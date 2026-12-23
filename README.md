# RouteHub — AI-Powered Transport & Material Management System

RouteHub is a full-stack transport, fleet, inventory, and automated billing management platform built with **React (Vite + Tailwind CSS)**, **Python (Flask)**, and **MySQL**. It features an integrated AI chatbot (`OsirisChatDrawer`), AI cost prediction, global search, and streamlined truck, stock, and billing workflows.

## Key Features
- **Dashboard Overview:** Centralized view of fleet, stock, and billing metrics.
- **Truck Management:** Track and manage transport vehicles and operations.
- **Stock Management:** Monitor material inventory levels and updates.
- **Billing Hub & Bill Generation:** Automated billing, invoice generation, and payment tracking.
- **AI Cost Prediction:** Estimate transport costs using AI-assisted prediction.
- **Osiris AI Chat Drawer:** Integrated chatbot assistant for quick queries.
- **Global Search & Auth:** Unified search bar, authentication modal, and system settings.

## System Workflow

```mermaid
flowchart TD
    A[User / Admin] --> B[React + Vite Frontend]
    B --> C{Modules}
    C --> D[Truck Management]
    C --> E[Stock Management]
    C --> F[Billing Hub]
    C --> G[AI Cost Prediction]
    C --> H[Osiris AI Chat]
    D & E & F & G & H --> I[Flask REST API Backend]
    I --> J[(MySQL Database)]