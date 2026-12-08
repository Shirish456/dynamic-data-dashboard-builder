# Dashboard Wireframe – Dynamic Data Dashboard Builder

## 1. Dashboard Overview

The dashboard provides a simple interface to visualize business datasets using KPI cards, charts, and customizable widgets.

## 2. Dashboard Layout

The dashboard contains the following sections:

- Sidebar Navigation
- Top Navigation Bar
- Dashboard Header
- KPI Cards
- Charts Section
- Widget Management Section

## 3. Sidebar Navigation

- Dashboard
- My Dashboards
- Datasets
- Widgets
- Settings
- Logout

## 4. KPI Cards

| KPI Card | Description |
|---|---|
| Total Revenue | Displays total revenue |
| Total Sales | Displays total sales |
| Total Orders | Displays total orders |
| Total Customers | Displays total customers |

## 5. Charts

| Chart Type | Purpose |
|---|---|
| Bar Chart | Compare sales across categories |
| Line Chart | Display revenue trends over time |
| Pie Chart | Show category-wise distribution |

## 6. Widget Management

Users can:

- Add widgets to the dashboard.
- Remove unwanted widgets.
- Select chart types.
- Choose metrics.
- Customize dashboard widgets.

## 7. Filters

- Date Range Filter
- Dataset Selection
- Metric Selection
- Chart Type Selection

## 8. UI Requirements

- Clean and modern design.
- Responsive layout.
- Easy navigation.
- Consistent colors and typography.
- User-friendly interface.

## 9. Frontend Technologies

- React.js
- HTML
- CSS
- JavaScript
- Recharts
- Axios

## 10. Expected Outcome

A responsive and interactive dashboard that displays business metrics through KPI cards, charts, and customizable widgets.

## 11. Visual Dashboard Wireframe

```text
------------------------------------------------
| Logo       Dynamic Dashboard       Profile    |
------------------------------------------------
| Sidebar       | Dashboard Overview            |
|               |                               |
| Dashboard     | [Revenue] [Sales]              |
| My Dashboards | [Orders]  [Customers]          |
| Datasets      |                               |
| Widgets       |                               |
| Settings      | [Sales Bar Chart]              |
|               |                               |
|               | [Revenue Line] [Category Pie]  |
------------------------------------------------
```

### Layout Description

- Header: Displays application name and user profile.
- Sidebar: Provides navigation options.
- KPI Section: Displays four important business metrics.
- Charts Section: Displays sales, revenue, and category data.


## 12. Component Placement

| Component | Placement |
|---|---|
| Sidebar | Left side |
| Navbar | Top |
| KPI Cards | Top of dashboard |
| Bar Chart | Middle left |
| Line Chart | Middle right |
| Pie Chart | Bottom section |
| Widget Controls | Dashboard header |

## 13. User Interactions

| Feature | Action | Expected Result |
|---|---|---|
| Date Filter | Select date | Update dashboard data |
| Chart Selector | Select chart type | Change chart display |
| Add Widget | Click Add | Add widget |
| Remove Widget | Click Remove | Remove widget |
| Dataset Selector | Select dataset | Display selected dataset |

## 14. Responsive Design

- Desktop: Display sidebar, KPI cards and multiple charts.
- Tablet: Adjust card and chart layout.
- Mobile: Stack KPI cards and charts vertically.
- Ensure navigation is accessible on smaller screens.


## 15. React Component Planning

| Component | Responsibility |
|---|---|
| DashboardLayout | Main dashboard structure |
| Sidebar | Navigation menu |
| Navbar | Header and user profile |
| DashboardContent | Display dashboard sections |
| KPICards | Display selected metrics |
| ChartPanel | Display dynamic charts |
| DatasetSelector | Select available datasets |
| WidgetManager | Add and remove widgets |
| DateFilter | Filter dashboard data |

## 16. Component Interaction

- DatasetSelector provides the selected dataset.
- KPICards display calculated metrics.
- ChartPanel displays selected data visually.
- WidgetManager controls dashboard widgets.
- DateFilter updates the displayed data based on date selection.

## 17. Frontend and Backend Coordination

- React frontend communicates with Spring Boot APIs.
- Axios is used for API requests.
- Backend responses are displayed in dashboard components.
- Authentication is handled using the agreed backend security mechanism.

