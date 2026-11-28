# LipaQR – Digital Payments Prototype for Lamu County

**LipaQR** is a digital payment management prototype designed to explore how QR-code technology can simplify the collection and management of public service payments in Lamu County, Kenya.

The project aims to provide a simple, accessible digital payment experience for residents, businesses, and county administrators.

## Project Overview

LipaQR explores a QR-based payment system inspired by digital payment solutions such as DuitNow QR. It is intended to demonstrate how public service payments could be requested, tracked, and managed through a centralized digital platform.

The current version is an early-stage prototype. It uses simulated payments and is not connected to Safaricom M-Pesa or any live financial institution.

## Application Screenshots

### 1. Admin Dashboard

![LipaQR Admin Dashboard](dashboard.png.png)

### 2. Payment Portal

![LipaQR Payment Portal](payment-portal.png.png)

### 3. Transaction Management

![LipaQR Transaction Management](transactions.png.png)

## Key Features

- **Admin Dashboard:** A central interface for viewing payment activity.
- **Payment Portal:** An interface for creating payment requests.
- **Service Management:** Demonstration of different county service categories.
- **Transaction Management:** Viewing and tracking payment transactions.
- **Simulated M-Pesa Payments:** Testing payment workflows without processing real money.
- **Digital Payment References:** Generating unique references for payment requests.

## Demonstration Services

The prototype currently includes:

| Service | Demonstration Amount |
|---|---:|
| Business Permit | KES 5,000 |
| Market Fee | KES 250 |
| Parking Fee | KES 100 |
| Land Rates | KES 12,500 |

*These are demonstration values and should not be interpreted as official Lamu County Government fees.*

## Technology Stack

**Frontend**
- React
- Vite
- JavaScript
- CSS

**Backend**
- Node.js
- Express.js

**Database**
- SQLite
- better-sqlite3

**Version Control**
- Git
- GitHub

## Project Structure

```text
LipaQR/
├── client/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── api.js
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── server.js
│   ├── package.json
│   └── package-lock.json
│
├── .gitignore
└── README.md
```

## Running the Project Locally

### Requirements
- Node.js
- npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/hudhaifa002/LipaQR.git
cd LipaQR
```

### 2. Install backend dependencies

```bash
cd server
npm install
```

### 3. Start the backend

```bash
node server.js
```

The backend runs at:

`http://localhost:5000`

### 4. Install frontend dependencies

Open a second terminal:

```bash
cd LipaQR/client
npm install
```

### 5. Start the frontend

```bash
npm run dev
```

Open the local Vite address displayed in your terminal, normally:

`http://localhost:5173`

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Check backend status |
| GET | `/api/services` | Retrieve available services |
| GET | `/api/transactions` | Retrieve transactions |
| POST | `/api/transactions` | Create a payment request |
| POST | `/api/transactions/:id/simulate-payment` | Simulate a payment |

## Project Status

**Current stage:** Early-stage functional prototype.

The current version demonstrates the basic payment request and transaction management workflow. Future development may include:

- QR-code generation and scanning.
- Actual M-Pesa Daraja API integration.
- Secure administrator authentication and authorization.
- Payment confirmation and digital receipts.
- Improved reporting and transaction analytics.
- Deployment for real-world testing.
## What I Learned

Developing LipaQR has been an important learning experience that strengthened my interest in computer science and software development.

Through this project, I gained practical experience in:

- **Frontend Development:** Understanding how React, JavaScript and CSS can be used to build interactive user interfaces.
- **Backend Development:** Learning how Node.js and Express.js handle requests, manage application logic and provide data through APIs.
- **Frontend–Backend Integration:** Understanding how a web application communicates with a backend to retrieve information and submit payment requests.
- **Database Management:** Exploring how SQLite stores and retrieves transaction and service information.
- **API Development and Testing:** Creating and testing API endpoints for payment requests and transaction management.
- **Problem-Solving:** Identifying errors, debugging code and improving the application through practical experimentation.
- **Version Control:** Using Git and GitHub to manage project files, document development progress and share my work.

Most importantly, this project taught me that technology can be applied to address practical challenges in local communities. It motivated me to deepen my knowledge of software engineering and develop more reliable, secure and accessible digital solutions.
## Important Notice

LipaQR is an independent development project and is not an official Lamu County Government payment platform. It is not currently authorized to collect government revenue or process real financial transactions.

All payments in this prototype are simulated.

## Developer

**Hudhaifa Yusuf**

GitHub: https://github.com/hudhaifa002

Repository: https://github.com/hudhaifa002/LipaQR

---

*Building practical digital payment solutions for local government services in Kenya.
