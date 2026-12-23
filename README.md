<div align="center">

# RouteHub — AI-Powered Transport & Material Management System

[![React](https://img.shields.io/badge/Frontend-React%20%2B%20Vite-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Styling-Tailwind%20CSS-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Flask](https://img.shields.io/badge/Backend-Python%20%2B%20Flask-000000?style=flat-square&logo=flask&logoColor=white)](https://flask.palletsprojects.com/)
[![MySQL](https://img.shields.io/badge/Database-MySQL-4479A1?style=flat-square&logo=mysql&logoColor=white)](https://www.mysql.com/)

**A full-stack fleet, material inventory, automated billing, and AI-assisted logistics platform.**

![RouteHub Landing Page](screenshots/LandingPage.png)

</div>

---

## Key Features
- **Dashboard Overview:** Centralized analytics for fleet status, stock levels, and billing metrics.
- **Truck Management:** Add, track, and manage transport vehicles and trip operations.
- **Stock Management:** Monitor material inventory levels, dispatches, and real-time updates.
- **Billing Hub & Bill Generation:** Automated freight billing, invoice generation, and payment tracking.
- **AI Cost Prediction:** Estimate transport costs dynamically using AI-assisted prediction.
- **Osiris AI Chat Drawer:** Integrated chatbot assistant for quick operational queries and navigation.
- **Global Search, Auth & Settings:** Unified search bar, user authentication modal, and system preferences.

---

## System Architecture Flowchart

```mermaid
flowchart TD
    A[User / Admin] --> B[React + Vite Frontend]
    B --> C[Auth Modal & Global Search]
    B --> D{Core Modules}
    D --> E[Dashboard Overview]
    D --> F[Truck Management]
    D --> G[Stock Management]
    D --> H[Billing Hub & Generator]
    D --> I[AI Cost Prediction]
    D --> J[Osiris AI Chat Drawer]
    E & F & G & H & I & J --> K[Flask REST API Backend]
    K --> L[(MySQL Database)]
```

## End-to-End Billing & AI Workflow

```mermaid
sequenceDiagram
    actor User
    participant UI as React Frontend
    participant API as Flask Backend
    participant DB as MySQL Database

    User->>UI: Select Truck, Material & Route
    UI->>API: Request AI Cost Prediction
    API-->>UI: Return Estimated Freight Cost
    User->>UI: Generate Invoice
    UI->>API: POST Billing & Stock Update
    API->>DB: Save Bill & Deduct Inventory
    DB-->>API: Confirm Transaction
    API-->>UI: Display Final Bill in Billing Hub
```

---

## Tech Stack
- **Frontend:** React, Vite, Tailwind CSS
- **Backend:** Python, Flask
- **Database:** MySQL (`sql.sql`)

## Project Structure
```text
RouteHub/
├── backend/
│   ├── app.py
│   └── requirement.txt
├── frontend/
│   ├── public/logo.png
│   └── src/
│       ├── components/
│       │   ├── AiCostPrediction.jsx
│       │   ├── AuthModal.jsx
│       │   ├── BillingHub.jsx
│       │   ├── DashboardOverview.jsx
│       │   ├── DashboardSidebar.jsx
│       │   ├── OsirisChatDrawer.jsx
│       │   ├── SearchBar.jsx
│       │   ├── Settings.jsx
│       │   ├── StockManagement.jsx
│       │   └── TruckManagement.jsx
│       ├── app.jsx
│       └── main.jsx
├── screenshots/
├── sql.sql
└── .gitignore
```

---

## Screenshots

### 1. Landing Page
![Landing Page](screenshots/LandingPage.png)

### 2. Authentication
![Auth Modal](screenshots/AuthModal.png)

### 3. Dashboard Overview
![Dashboard](screenshots/Dashboard.png)

### 4. Truck Management
![Truck Management 1](screenshots/TruckManagement-1.png)
![Truck Management 2](screenshots/TruckManagement-2.png)

### 5. Stock Management
![Stock Management](screenshots/StockManagement.png)

### 6. Billing Hub & Bill Generation
![Billing Hub 1](screenshots/BillingHub-1.png)
![Billing Hub 2](screenshots/BillingHub-2.png)
![Billing Hub 3](screenshots/BillingHub-3.png)
![Bill Generate](screenshots/Bill-Generate.png)

### 7. AI Cost Prediction
![AI Cost Prediction](screenshots/AI-Cost-Prediction.png)

### 8. Osiris AI Chatbot
![Chatbot](screenshots/Chatbot.png)

### 9. Settings
![Settings](screenshots/Setting.png)

---

## Local Setup

### 1. Database Setup
Import `sql.sql` into your local MySQL server.

### 2. Backend (Flask)
```bash
cd backend
pip install -r requirement.txt
python app.py
```

### 3. Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```

---

## Contributors
- **Adityavardhan Gavande** ([@Adityavardhan-Gavande](https://github.com/Adityavardhan-Gavande))
- **Atharv Sonavane** ([@atharv-sonavane-97](https://github.com/atharv-sonavane-97))
- **Atharva Gurunath Zunjarrao** ([@zunjarraoatharva96-create](https://github.com/zunjarraoatharva96-create))
