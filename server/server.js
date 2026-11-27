
const express = require("express");
const cors = require("cors");
const Database = require("better-sqlite3");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Database connection
const db = new Database(path.join(__dirname, "lipaqr.db"));
db.pragma("foreign_keys = ON");

// Create database tables
db.exec(`
  CREATE TABLE IF NOT EXISTS services (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    amount REAL NOT NULL,
    active INTEGER DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    reference TEXT UNIQUE NOT NULL,
    payer_name TEXT NOT NULL,
    service_id INTEGER,
    amount REAL NOT NULL,
    payment_method TEXT DEFAULT 'M-Pesa Demo',
    status TEXT DEFAULT 'Pending',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (service_id) REFERENCES services(id)
  );
`);

// Add phone_number to existing databases if it does not exist
const transactionColumns = db.prepare(
  "PRAGMA table_info(transactions)"
).all();

if (!transactionColumns.some(column => column.name === "phone_number")) {
  db.exec("ALTER TABLE transactions ADD COLUMN phone_number TEXT");
}

// Add sample services if the table is empty
const serviceCount = db.prepare(
  "SELECT COUNT(*) AS count FROM services"
).get();

if (serviceCount.count === 0) {
  const insertService = db.prepare(`
    INSERT INTO services (name, description, amount)
    VALUES (?, ?, ?)
  `);

  insertService.run("Business Permit", "County business permit payment", 5000);
  insertService.run("Market Fee", "Daily market trading fee", 250);
  insertService.run("Parking Fee", "County parking payment", 100);
  insertService.run("Land Rates", "County land rates payment", 12500);
}

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "LipaQR backend is running",
    database: "Connected"
  });
});

// Get all active county services
app.get("/api/services", (req, res) => {
  const services = db.prepare(
    "SELECT * FROM services WHERE active = 1"
  ).all();

  res.json({
    success: true,
    data: services
  });
});

// Get all transactions
app.get("/api/transactions", (req, res) => {
  const transactions = db.prepare(`
    SELECT transactions.*, services.name AS service_name
    FROM transactions
    LEFT JOIN services ON transactions.service_id = services.id
    ORDER BY transactions.id DESC
  `).all();

  res.json({
    success: true,
    data: transactions
  });
});

// Create a new pending transaction
app.post("/api/transactions", (req, res) => {
  try {
    const { payer_name, phone_number, service_id } = req.body;

    if (
      typeof payer_name !== "string" ||
      !payer_name.trim() ||
      typeof phone_number !== "string" ||
      !phone_number.trim() ||
      !Number.isInteger(Number(service_id)) ||
      Number(service_id) <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid payer name, phone number and service."
      });
    }

    const service = db.prepare(`
      SELECT * FROM services
      WHERE id = ? AND active = 1
    `).get(Number(service_id));

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "The selected service was not found or is inactive."
      });
    }

    const reference =
      "LQ-" +
      Date.now() +
      "-" +
      crypto.randomBytes(3).toString("hex").toUpperCase();

    const result = db.prepare(`
      INSERT INTO transactions
      (reference, payer_name, phone_number, service_id, amount, payment_method, status)
      VALUES (?, ?, ?, ?, ?, 'M-Pesa Demo', 'Pending')
    `).run(
      reference,
      payer_name.trim(),
      phone_number.trim(),
      service.id,
      service.amount
    );

    const transaction = db.prepare(`
      SELECT transactions.*, services.name AS service_name
      FROM transactions
      LEFT JOIN services ON transactions.service_id = services.id
      WHERE transactions.id = ?
    `).get(result.lastInsertRowid);

    res.status(201).json({
      success: true,
      message: "Payment request created successfully.",
      data: transaction
    });

  } catch (error) {
    console.error("Transaction creation error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to create transaction."
    });
  }
});

// Simulate payment confirmation
app.post("/api/transactions/:id/simulate-payment", (req, res) => {
  try {
    const transactionId = Number(req.params.id);

    if (!Number.isInteger(transactionId) || transactionId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid transaction ID."
      });
    }

    const transaction = db.prepare(
      "SELECT * FROM transactions WHERE id = ?"
    ).get(transactionId);

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found."
      });
    }

    if (transaction.status !== "Pending") {
      return res.status(409).json({
        success: false,
        message: "This transaction has already been processed.",
        data: transaction
      });
    }

    db.prepare(`
      UPDATE transactions
      SET status = 'Successful'
      WHERE id = ? AND status = 'Pending'
    `).run(transactionId);

    const updatedTransaction = db.prepare(`
      SELECT transactions.*, services.name AS service_name
      FROM transactions
      LEFT JOIN services ON transactions.service_id = services.id
      WHERE transactions.id = ?
    `).get(transactionId);

    res.json({
      success: true,
      message: "Demo payment successful. No real M-Pesa payment was made.",
      data: updatedTransaction
    });

  } catch (error) {
    console.error("Payment simulation error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to process simulated payment."
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`LipaQR backend running at http://localhost:${PORT}`);
});
