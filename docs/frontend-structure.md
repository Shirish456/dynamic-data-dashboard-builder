# Frontend Architecture and Component Planning
## Dynamic Data Dashboard Builder

## 1. Frontend Overview

The frontend provides an interactive interface for users to manage dashboards, view business metrics, visualize datasets and customize dashboard widgets.

The frontend will communicate with the Spring Boot backend through REST APIs.

### Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| HTML5 | Page structure |
| CSS3 | Styling and responsive design |
| JavaScript | Application logic |
| Recharts | Data visualization |
| Axios | Backend API communication |

## 2. Frontend Project Structure

The following folder structure is proposed for the React application.

```text
frontend/
│
├── public/
│   └── favicon.ico
│
├── src/
│   │
│   ├── assets/
│   │   ├── images/
│   │   └── icons/
│   │
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Sidebar.jsx
│   │   │   ├── Navbar.jsx
│   │   │   └── DashboardLayout.jsx
│   │   │
│   │   ├── dashboard/
│   │   │   ├── DashboardContent.jsx
│   │   │   └── KPICards.jsx
│   │   │
│   │   ├── charts/
│   │   │   └── ChartPanel.jsx
│   │   │
│   │   ├── widgets/
│   │   │   └── WidgetManager.jsx
│   │   │
│   │   └── filters/
│   │       ├── DateFilter.jsx
│   │       └── DatasetSelector.jsx
│   │
│   ├── pages/
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── Dashboard.jsx
│   │   ├── MyDashboards.jsx
│   │   ├── Datasets.jsx
│   │   └── Settings.jsx
│   │
│   ├── services/
│   │   └── api.js
│   │
│   ├── hooks/
│   │
│   ├── context/
│   │
│   ├── styles/
│   │   ├── global.css
│   │   ├── dashboard.css
│   │   └── responsive.css
│   │
│   ├── App.jsx
│   └── main.jsx
│
├── package.json
└── index.html
```

## 3. Component Responsibilities

### 3.1 DashboardLayout

- Provides the main application layout.
- Combines sidebar and navigation bar.
- Displays dashboard content.
- Maintains consistent page structure.

### 3.2 Sidebar

Provides application navigation.

Menu items:

- Dashboard
- My Dashboards
- Datasets
- Widgets
- Settings
- Logout

### 3.3 Navbar

- Displays application name and logo.
- Displays user profile information.
- Provides navigation and account-related actions.

### 3.4 DashboardContent

- Displays the dashboard overview.
- Organizes KPI cards and charts.
- Displays selected dashboard information.

### 3.5 KPICards

Displays important business metrics.

| KPI | Description |
|---|---|
| Total Revenue | Displays total revenue |
| Total Sales | Displays total sales |
| Total Orders | Displays total orders |
| Total Customers | Displays total customers |

### 3.6 ChartPanel

Responsible for displaying different chart types using Recharts.

Supported charts:

- Bar Chart
- Line Chart
- Pie Chart

### 3.7 DatasetSelector

- Displays available datasets.
- Allows users to select a dataset.
- Passes the selected dataset to dashboard components.

### 3.8 WidgetManager

- Adds widgets to dashboards.
- Removes unwanted widgets.
- Selects chart types.
- Configures widget metrics.
- Manages widget customization.

### 3.9 DateFilter

- Allows users to select a date range.
- Updates dashboard data according to the selected range.

## 4. Component Placement

| Component | Placement |
|---|---|
| Sidebar | Left side |
| Navbar | Top |
| KPI Cards | Top dashboard section |
| Bar Chart | Middle left |
| Line Chart | Middle right |
| Pie Chart | Bottom section |
| Widget Controls | Dashboard header |

## 5. Component Interaction and Data Flow

1. DatasetSelector provides the selected dataset.
2. DateFilter provides the selected date range.
3. DashboardContent coordinates dashboard information.
4. KPICards display calculated business metrics.
5. ChartPanel displays selected data visually.
6. WidgetManager controls adding, removing and configuring widgets.
7. Axios communicates with the Spring Boot backend.

## 6. Frontend and Backend Integration

The React frontend will communicate with Spring Boot REST APIs.

| Frontend Service | Backend Responsibility |
|---|---|
| User Registration | Register application users |
| User Login | Authenticate users |
| Dashboard Service | Manage dashboards |
| Dataset Service | Manage datasets |
| Widget Service | Manage widget configurations |

Axios will be used to send HTTP requests and receive JSON responses.

The backend currently uses Spring Boot and PostgreSQL.

## 7. Responsive Design

### Desktop
- Display sidebar and navbar.
- Display KPI cards in a horizontal layout.
- Display multiple charts in a grid.

### Tablet
- Adjust KPI card and chart widths.
- Maintain accessible navigation.
- Reduce the number of chart columns.

### Mobile
- Stack KPI cards vertically.
- Display charts vertically.
- Provide collapsible sidebar navigation.
- Ensure controls remain accessible.

## 8. UI Design Requirements

- Clean and modern interface.
- Consistent colors and typography.
- Reusable React components.
- Responsive layouts.
- Easy navigation.
- Consistent spacing and alignment.
- Clear chart labels and legends.
- User-friendly widget controls.

## 9. Future Frontend Enhancements

- Drag-and-drop widget arrangement.
- Dashboard customization.
- Multiple dashboard themes.
- Real-time dashboard updates.
- Dashboard export functionality.
- Interactive chart filtering.

## 10. Conclusion

The proposed frontend architecture provides a modular and reusable structure for the Dynamic Data Dashboard Builder.

Each component has a specific responsibility, making development, testing and maintenance easier.

The architecture supports future integration with Spring Boot REST APIs and allows the application to scale as new dashboard features are introduced.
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
