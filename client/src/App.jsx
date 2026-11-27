
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  ArrowLeftRight,
  QrCode,
  Building2,
  Users,
  Settings,
  Search,
  Bell,
  ChevronDown,
  ArrowUpRight,
  Wallet,
  CheckCircle2,
  Clock3,
  MoreHorizontal,
  Plus,
  Download,
  Menu,
  X,
} from "lucide-react";
import "./App.css";
import api, { getServices, getTransactions } from "./api";

const navItems = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Make a Payment", icon: Wallet },
  { label: "Transactions", icon: ArrowLeftRight },
  { label: "QR Codes", icon: QrCode },
  { label: "County Services", icon: Building2 },
  { label: "Users & Staff", icon: Users },
  { label: "Settings", icon: Settings },
];

function App() {
  const [active, setActive] = useState("Overview");
  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const [countyServices, setCountyServices] = useState([]);
  const [transactions, setTransactions] = useState([]);

  const [servicesLoading, setServicesLoading] = useState(true);
  const [transactionsLoading, setTransactionsLoading] = useState(true);

  const [servicesError, setServicesError] = useState("");
  const [transactionsError, setTransactionsError] = useState("");

  const refreshTransactions = () => {
    getTransactions()
      .then((result) => setTransactions(result.data || []))
      .catch((error) =>
        console.error("Transactions refresh error:", error)
      );
  };

  useEffect(() => {
    getServices()
      .then((result) => {
        setCountyServices(result.data || []);
      })
      .catch((error) => {
        console.error("Services error:", error);
        setServicesError("Could not load county services.");
      })
      .finally(() => {
        setServicesLoading(false);
      });

    getTransactions()
      .then((result) => {
        setTransactions(result.data || []);
      })
      .catch((error) => {
        console.error("Transactions error:", error);
        setTransactionsError("Could not load transactions.");
      })
      .finally(() => {
        setTransactionsLoading(false);
      });
  }, []);

  const formattedTransactions = transactions.map((item) => ({
    id: item.reference,
    name: item.payer_name,
    service: item.service_name || "County Service",
    date: item.created_at
      ? new Date(
          item.created_at.replace(" ", "T") + "Z"
        ).toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "N/A",
    amount: Number(item.amount || 0),
    status: item.status || "Pending",
  }));

  const filteredTransactions = formattedTransactions.filter(
    (transaction) =>
      `${transaction.id} ${transaction.name} ${transaction.service}`
        .toLowerCase()
        .includes(search.toLowerCase())
  );

  const successfulTransactions = formattedTransactions.filter(
    (item) => item.status.toLowerCase() === "successful"
  );

  const pendingTransactions = formattedTransactions.filter(
    (item) => item.status.toLowerCase() === "pending"
  );

  const totalRevenue = successfulTransactions.reduce(
    (total, item) => total + item.amount,
    0
  );

  const successRate = formattedTransactions.length
    ? Math.round(
        (successfulTransactions.length /
          formattedTransactions.length) *
          100
      )
    : 0;

  const currency = (amount) =>
    `KES ${Number(amount || 0).toLocaleString("en-KE")}`;

  const today = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">
            <QrCode size={25} />
          </div>

          <div>
            <h2>
              Lipa<span>QR</span>
            </h2>
            <p>COUNTY PAYMENTS</p>
          </div>

          <button
            className="mobile-close"
            onClick={() => setMenuOpen(false)}
          >
            <X />
          </button>
        </div>

        <div className="workspace-label">WORKSPACE</div>

        <div className="nav-list">
          {navItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.label}
                className={`nav-item ${
                  active === item.label ? "active" : ""
                }`}
                onClick={() => {
                  setActive(item.label);
                  setMenuOpen(false);
                }}
              >
                <Icon size={19} />
                <span>{item.label}</span>

                {item.label === "Transactions" && (
                  <span className="nav-count">
                    {transactions.length}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">?</div>
            <strong>Need assistance?</strong>
            <p>Contact the LipaQR support team.</p>

            <button
              onClick={() =>
                alert("Support feature coming soon.")
              }
            >
              Get support <ArrowUpRight size={14} />
            </button>
          </div>

          <div className="profile">
            <div className="avatar">LA</div>

            <div className="profile-info">
              <strong>County Administrator</strong>
              <span>Administrator</span>
            </div>

            <MoreHorizontal size={20} />
          </div>
        </div>
      </aside>

      {menuOpen && (
        <div
          className="mobile-overlay"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu"
              onClick={() => setMenuOpen(true)}
            >
              <Menu />
            </button>

            <div className="breadcrumb">
              Lamu County <span>/</span> <strong>{active}</strong>
            </div>
          </div>

          <div className="topbar-right">
            <div className="environment">
              <span /> DEMO ENVIRONMENT
            </div>

            <button className="notification">
              <Bell size={19} />
              <i />
            </button>

            <div className="top-profile">
              <div className="avatar small">LA</div>
              <ChevronDown size={16} />
            </div>
          </div>
        </header>

        <div className="page-content">
          {active === "Make a Payment" ? (
            <PaymentPortal
              services={countyServices}
              servicesLoading={servicesLoading}
              servicesError={servicesError}
              currency={currency}
              onTransactionsChanged={refreshTransactions}
            />
          ) : (
            <>
              <div className="welcome-row">
                <div>
                  <div className="eyebrow">
                    {today.toUpperCase()}
                  </div>

                  <h1>
                    {active === "Overview"
                      ? "County overview"
                      : active}
                  </h1>

                  <p>
                    Welcome back. Here's what's happening with
                    county payments.
                  </p>
                </div>

                <div className="welcome-actions">
                  <button
                    className="secondary-button"
                    onClick={() => window.print()}
                  >
                    <Download size={16} /> Export report
                  </button>

                  <button
                    className="primary-button"
                    onClick={() => setActive("QR Codes")}
                  >
                    <Plus size={17} /> Create QR code
                  </button>
                </div>
              </div>

              <div className="stats-grid">
                <StatCard
                  title="Total revenue"
                  value={currency(totalRevenue)}
                  icon={<Wallet />}
                  note="Successful payments"
                />

                <StatCard
                  title="Transactions"
                  value={formattedTransactions.length.toLocaleString(
                    "en-KE"
                  )}
                  icon={<ArrowLeftRight />}
                  note="Recorded transactions"
                />

                <StatCard
                  title="Successful payments"
                  value={successfulTransactions.length.toLocaleString(
                    "en-KE"
                  )}
                  icon={<CheckCircle2 />}
                  note={`${successRate}% success rate`}
                />

                <StatCard
                  title="Pending payments"
                  value={pendingTransactions.length.toLocaleString(
                    "en-KE"
                  )}
                  icon={<Clock3 />}
                  note="Awaiting confirmation"
                />
              </div>

              <div className="dashboard-grid">
                <section className="panel revenue-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Revenue overview</h3>
                      <p>
                        Revenue from successful database transactions
                      </p>
                    </div>

                    <select defaultValue="All time">
                      <option>All time</option>
                    </select>
                  </div>

                  <div className="revenue-summary">
                    <strong>{currency(totalRevenue)}</strong>
                    <span>Database total</span>
                  </div>

                  <div className="chart">
                    {[
                      42, 65, 48, 78, 55, 88,
                      68, 95, 61, 80, 72, 100,
                    ].map((height, index) => (
                      <div
                        className="chart-column"
                        key={index}
                      >
                        <div
                          className="chart-bar"
                          style={{ height: `${height}%` }}
                        />

                        <span>
                          {
                            [
                              "M", "T", "W", "T", "F", "S",
                              "S", "M", "T", "W", "T", "F",
                            ][index]
                          }
                        </span>
                      </div>
                    ))}
                  </div>

                  <p className="chart-note">
                    Chart bars are illustrative; daily revenue
                    history is not yet connected.
                  </p>
                </section>

                <section className="panel services-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>County services</h3>
                      <p>
                        Services retrieved from the LipaQR database
                      </p>
                    </div>

                    <button className="dots-button">
                      <MoreHorizontal />
                    </button>
                  </div>

                  <div className="service-list">
                    {servicesLoading ? (
                      <p>Loading county services...</p>
                    ) : servicesError ? (
                      <p>{servicesError}</p>
                    ) : countyServices.length === 0 ? (
                      <p>No county services found.</p>
                    ) : (
                      countyServices.map((service, index) => {
                        const highestAmount = Math.max(
                          ...countyServices.map((item) =>
                            Number(item.amount)
                          )
                        );

                        const percentage = highestAmount
                          ? (Number(service.amount) /
                              highestAmount) *
                            100
                          : 0;

                        return (
                          <div
                            className="service-item"
                            key={service.id}
                          >
                            <div className="service-top">
                              <span>
                                <i
                                  className={`service-dot dot-${
                                    index % 4
                                  }`}
                                />
                                {service.name}
                              </span>

                              <strong>
                                {currency(service.amount)}
                              </strong>
                            </div>

                            <div className="progress-track">
                              <div
                                className={`progress-fill fill-${
                                  index % 4
                                }`}
                                style={{
                                  width: `${percentage}%`,
                                }}
                              />
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  <button
                    className="text-link"
                    onClick={() => setActive("County Services")}
                  >
                    View all services <ArrowUpRight size={14} />
                  </button>
                </section>
              </div>

              <section className="panel transactions-panel">
                <div className="panel-heading transactions-heading">
                  <div>
                    <h3>Recent transactions</h3>
                    <p>
                      Payment records retrieved from the database
                    </p>
                  </div>

                  <div className="transaction-actions">
                    <div className="search-box">
                      <Search size={16} />

                      <input
                        placeholder="Search transactions..."
                        value={search}
                        onChange={(e) =>
                          setSearch(e.target.value)
                        }
                      />
                    </div>

                    <button
                      className="secondary-button compact"
                      onClick={() => setActive("Transactions")}
                    >
                      View all
                    </button>
                  </div>
                </div>

                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>TRANSACTION ID</th>
                        <th>PAYER</th>
                        <th>SERVICE</th>
                        <th>DATE</th>
                        <th>AMOUNT</th>
                        <th>STATUS</th>
                        <th></th>
                      </tr>
                    </thead>

                    <tbody>
                      {transactionsLoading ? (
                        <tr>
                          <td colSpan="7" className="empty-state">
                            Loading transactions...
                          </td>
                        </tr>
                      ) : transactionsError ? (
                        <tr>
                          <td colSpan="7" className="empty-state">
                            {transactionsError}
                          </td>
                        </tr>
                      ) : filteredTransactions.length === 0 ? (
                        <tr>
                          <td colSpan="7" className="empty-state">
                            No transactions found. Payment records
                            will appear here.
                          </td>
                        </tr>
                      ) : (
                        filteredTransactions.map((transaction) => (
                          <tr key={transaction.id}>
                            <td className="transaction-id">
                              {transaction.id}
                            </td>

                            <td className="payer-name">
                              {transaction.name}
                            </td>

                            <td>{transaction.service}</td>
                            <td>{transaction.date}</td>

                            <td className="amount">
                              {currency(transaction.amount)}
                            </td>

                            <td>
                              <span
                                className={`status status-${transaction.status.toLowerCase()}`}
                              >
                                {transaction.status}
                              </span>
                            </td>

                            <td>
                              <button className="dots-button">
                                <MoreHorizontal size={18} />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="table-footer">
                  <span>
                    Showing {filteredTransactions.length} of{" "}
                    {transactions.length} database transactions
                  </span>

                  <span>Database records</span>
                </div>
              </section>

              <footer className="footer">
                <span>© 2026 LipaQR · Prototype</span>
                <span>
                  Digital payments concept for county services
                </span>
              </footer>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

// Public-facing payment portal
function PaymentPortal({
  services,
  servicesLoading,
  servicesError,
  currency,
  onTransactionsChanged,
}) {
  const [payerName, setPayerName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [serviceId, setServiceId] = useState("");

  const [transaction, setTransaction] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const selectedService = services.find(
    (service) => String(service.id) === String(serviceId)
  );

  const createPayment = async (event) => {
    event.preventDefault();

    setError("");
    setSuccessMessage("");
    setBusy(true);

    try {
      const response = await api.post("/transactions", {
        payer_name: payerName,
        phone_number: phoneNumber,
        service_id: Number(serviceId),
      });

      setTransaction(response.data.data);
      onTransactionsChanged();

      setSuccessMessage(
        "Payment request created. This is a demonstration only."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not create payment request. Please try again."
      );
    } finally {
      setBusy(false);
    }
  };

  const simulatePayment = async () => {
    if (!transaction) return;

    setError("");
    setBusy(true);

    try {
      const response = await api.post(
        `/transactions/${transaction.id}/simulate-payment`
      );

      setTransaction(response.data.data);

      setSuccessMessage(
        "Demo payment successful. No real M-Pesa payment was made."
      );

      onTransactionsChanged();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not simulate payment. Please try again."
      );
    } finally {
      setBusy(false);
    }
  };

  const startNewPayment = () => {
    setPayerName("");
    setPhoneNumber("");
    setServiceId("");
    setTransaction(null);
    setError("");
    setSuccessMessage("");
  };

  return (
    <div style={{ maxWidth: "760px", margin: "0 auto" }}>
      <div className="welcome-row">
        <div>
          <div className="eyebrow">
            LAMU COUNTY · PUBLIC PORTAL
          </div>

          <h1>Make a payment</h1>

          <p>
            Pay for county services using the LipaQR demonstration
            portal.
          </p>
        </div>
      </div>

      <section
        className="panel"
        style={{
          padding: "28px",
          marginTop: "24px",
        }}
      >
        {transaction ? (
          <div>
            <div
              style={{
                textAlign: "center",
                marginBottom: "24px",
              }}
            >
              <CheckCircle2
                size={42}
                color={
                  transaction.status === "Successful"
                    ? "#159b72"
                    : "#64748b"
                }
              />

              <h2 style={{ margin: "12px 0 6px" }}>
                {transaction.status === "Successful"
                  ? "Payment successful"
                  : "Payment request created"}
              </h2>

              <p style={{ color: "#64748b" }}>
                {transaction.status === "Successful"
                  ? "Your demo transaction has been recorded."
                  : "Your transaction is pending demonstration confirmation."}
              </p>
            </div>

            <div
              style={{
                background: "#f6f8fb",
                borderRadius: "12px",
                padding: "18px",
                lineHeight: 2,
              }}
            >
              <div>
                <strong>Reference:</strong> {transaction.reference}
              </div>

              <div>
                <strong>Payer:</strong> {transaction.payer_name}
              </div>

              <div>
                <strong>Service:</strong> {transaction.service_name}
              </div>

              <div>
                <strong>Amount:</strong> {currency(transaction.amount)}
              </div>

              <div>
                <strong>Phone:</strong> {transaction.phone_number}
              </div>

              <div>
                <strong>Status:</strong> {transaction.status}
              </div>
            </div>

            {transaction.status === "Pending" && (
              <button
                className="primary-button"
                style={{
                  width: "100%",
                  justifyContent: "center",
                  marginTop: "20px",
                }}
                onClick={simulatePayment}
                disabled={busy}
              >
                {busy
                  ? "Processing..."
                  : "Simulate M-Pesa payment"}
              </button>
            )}

            {transaction.status === "Successful" && (
              <button
                className="secondary-button"
                style={{
                  width: "100%",
                  justifyContent: "center",
                  marginTop: "20px",
                }}
                onClick={startNewPayment}
              >
                Start another payment
              </button>
            )}
          </div>
        ) : (
          <form onSubmit={createPayment}>
            <h2 style={{ marginTop: 0 }}>Payment details</h2>

            <p
              style={{
                color: "#64748b",
                marginBottom: "24px",
              }}
            >
              Enter the payer details and select the county service.
            </p>

            <label
              style={{
                display: "block",
                marginBottom: "8px",
                fontWeight: 600,
              }}
            >
              Full name
            </label>

            <input
              value={payerName}
              onChange={(event) =>
                setPayerName(event.target.value)
              }
              placeholder="Enter payer's full name"
              required
              maxLength={100}
              style={fieldStyle}
            />

            <label style={labelStyle}>
              M-Pesa phone number
            </label>

            <input
              type="tel"
              value={phoneNumber}
              onChange={(event) =>
                setPhoneNumber(event.target.value)
              }
              placeholder="e.g. 0712345678"
              required
              maxLength={20}
              style={fieldStyle}
            />

            <label style={labelStyle}>County service</label>

            <select
              value={serviceId}
              onChange={(event) =>
                setServiceId(event.target.value)
              }
              required
              disabled={
                servicesLoading || Boolean(servicesError)
              }
              style={{
                ...fieldStyle,
                background: "white",
              }}
            >
              <option value="">
                {servicesLoading
                  ? "Loading services..."
                  : "Select a county service"}
              </option>

              {services.map((service) => (
                <option
                  key={service.id}
                  value={service.id}
                >
                  {service.name} — {currency(service.amount)}
                </option>
              ))}
            </select>

            {selectedService && (
              <div
                style={{
                  background: "#f6f8fb",
                  borderRadius: "8px",
                  padding: "14px",
                  marginBottom: "18px",
                }}
              >
                <strong>
                  Amount due: {currency(selectedService.amount)}
                </strong>

                <p
                  style={{
                    margin: "5px 0 0",
                    color: "#64748b",
                  }}
                >
                  {selectedService.description}
                </p>
              </div>
            )}

            {servicesError && (
              <p style={{ color: "#b42318" }}>
                {servicesError}
              </p>
            )}

            {error && (
              <p style={{ color: "#b42318" }}>{error}</p>
            )}

            <button
              type="submit"
              className="primary-button"
              style={{
                width: "100%",
                justifyContent: "center",
              }}
              disabled={
                busy ||
                servicesLoading ||
                Boolean(servicesError) ||
                services.length === 0
              }
            >
              {busy
                ? "Creating request..."
                : "Continue to payment"}
            </button>
          </form>
        )}

        {error && transaction && (
          <p style={{ color: "#b42318", marginTop: "16px" }}>
            {error}
          </p>
        )}

        {successMessage && transaction && (
          <p style={{ color: "#087a55", marginTop: "16px" }}>
            {successMessage}
          </p>
        )}
      </section>

      <p
        style={{
          color: "#64748b",
          fontSize: "13px",
          textAlign: "center",
          marginTop: "16px",
        }}
      >
        DEMO ONLY · No real M-Pesa transaction is initiated.
        Never enter or share your M-Pesa PIN here.
      </p>
    </div>
  );
}

const fieldStyle = {
  width: "100%",
  padding: "13px",
  marginBottom: "18px",
  border: "1px solid #d7dee8",
  borderRadius: "8px",
  boxSizing: "border-box",
};

const labelStyle = {
  display: "block",
  marginBottom: "8px",
  fontWeight: 600,
};

function StatCard({ title, value, icon, note }) {
  return (
    <section className="panel stat-card">
      <div className="stat-top">
        <span>{title}</span>
        <div className="stat-icon">{icon}</div>
      </div>

      <div className="stat-value">{value}</div>

      <div className="stat-bottom">
        <span>{note}</span>
      </div>
    </section>
  );
}

export default App;
