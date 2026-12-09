# Frontend Structure – Dynamic Data Dashboard Builder

## 1. Project Overview

The frontend is developed using React.js. It provides an interactive dashboard where users can manage datasets, view KPI metrics, generate charts, and manage widgets.

## 2. Existing Dashboard Wireframe Review

The existing dashboard wireframe contains:

- Sidebar navigation
- Top navigation bar
- Dashboard overview
- KPI cards
- Bar chart
- Line chart
- Pie chart
- Dataset selection
- Widget management
- Date filters

The React frontend will follow this layout.

## 3. Proposed React Folder Structure

```text
frontend/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── DashboardLayout.jsx
│   │   ├── Sidebar.jsx
│   │   ├── Navbar.jsx
│   │   ├── DashboardContent.jsx
│   │   ├── KPICards.jsx
│   │   ├── ChartPanel.jsx
│   │   ├── DatasetSelector.jsx
│   │   └── WidgetManager.jsx
│   ├── pages/
│   │   └── Dashboard.jsx
│   ├── services/
│   │   └── api.js
│   ├── styles/
│   │   └── dashboard.css
│   ├── App.jsx
│   └── main.jsx
├── package.json
└── README.md
```

## 4. Reusable React Components

### DashboardLayout
Provides the overall dashboard layout and combines the sidebar, navbar, and dashboard content.

### Sidebar
Displays navigation options such as Dashboard, My Dashboards, Datasets, Widgets, and Settings.

### Navbar
Displays the application title, user profile, and dashboard actions.

### DashboardContent
Organizes and displays the main dashboard sections.

### KPI Cards
Displays important metrics such as Total Revenue, Total Sales, Total Orders, and Total Customers.

### ChartPanel
Displays dynamic data using Bar Charts, Line Charts, and Pie Charts.

### DatasetSelector
Allows users to select available datasets for dashboard visualization.

### WidgetManager
Allows users to add, remove, and manage dashboard widgets.

## 5. Component Reusability

- KPI Cards can display different metrics.
- ChartPanel supports multiple chart types.
- Sidebar provides consistent navigation.
- Navbar can be reused across dashboard pages.
- WidgetManager manages multiple dashboard widgets.

## 6. Responsive Layout Planning

### Desktop
- Sidebar on the left.
- Navbar at the top.
- KPI cards arranged in a row.
- Charts displayed in multiple columns.

### Tablet
- Collapsible sidebar.
- KPI cards arranged in two columns.
- Charts adjusted to screen width.

### Mobile
- Sidebar converted into a menu.
- KPI cards displayed vertically.
- Charts arranged one below another.
- Buttons designed for touch interaction.

## 7. Frontend Technologies

- React.js
- JavaScript
- HTML
- CSS
- Recharts
- Axios

## 8. Expected Outcome

A modular, reusable, and responsive React dashboard frontend that can integrate with the Spring Boot backend and display dynamic dataset information.
