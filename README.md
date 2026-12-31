# Dynamic Data Dashboard Builder

An interactive full-stack web application that allows users to upload datasets, create dynamic dashboards, visualize data through multiple chart types, and manage dashboard widgets.

## Project Overview

Dynamic Data Dashboard Builder is designed to simplify data visualization and dashboard management. Users can upload datasets, create workspaces and dashboards, configure different chart types, calculate metrics, and export dashboard data.

The application provides secure authentication, user-specific data management, and persistent dashboard configurations.

## Key Features

- **User Authentication:** Secure registration and login using JWT authentication.
- **Workspace Management:** Create and manage workspaces.
- **Dashboard Management:** Create, view and delete dashboards.
- **Dataset Management:** Upload and manage datasets.
- **Dynamic Visualizations:** Support for nine chart types:
  - Bar Chart
  - Line Chart
  - Pie Chart
  - Area Chart
  - Scatter Chart
  - Horizontal Bar Chart
  - Combo Chart
  - Radar Chart
  - Stacked Bar Chart
- **Metric Calculations:** SUM, AVG, COUNT, MIN and MAX.
- **Widget Management:** Create, update, delete, search and reorder widgets.
- **Drag and Drop:** Arrange dashboard widgets with persistent ordering.
- **Data Export:** Download dashboard data in CSV and Excel formats.
- **User Profile:** Update profile information and password.
- **Theme Support:** Light and dark modes.
- **API Documentation:** Interactive Swagger UI.
- **Data Security:** User-level ownership validation for dashboards, widgets and datasets.

## Technology Stack

### Frontend
- React.js 19
- Vite
- JavaScript
- HTML5
- CSS3
- Recharts
- Lucide React
- dnd-kit

### Backend
- Java 21
- Spring Boot 3.5.16
- Spring Security
- Spring Data JPA
- Hibernate
- JWT Authentication
- Maven
- Caffeine Cache

### Database
- PostgreSQL

### Additional Tools
- Apache POI – Excel export
- Springdoc OpenAPI – Swagger documentation
- Git and GitHub
- Postman
- Visual Studio Code

## System Architecture

The application follows a three-layer architecture:

1. **Frontend:** React application responsible for the user interface, dashboard management and chart visualization.
2. **Backend:** Spring Boot REST APIs responsible for business logic, authentication, data processing and export functionality.
3. **Database:** PostgreSQL stores user accounts, workspaces, dashboards, widgets and datasets.

### Main Modules

- Authentication Module
- User Management Module
- Workspace Module
- Dashboard Module
- Dataset Module
- Widget Management Module
- Metric Calculation Module
- Dashboard Export Module

## Project Structure

```text
dynamic-data-dashboard-builder/
│
├── backend/
│   ├── src/main/java/com/axlero/dashboard/
│   │   ├── controller/
│   │   ├── service/
│   │   ├── entity/
│   │   ├── repository/
│   │   ├── security/
│   │   └── exception/
│   ├── src/main/resources/
│   └── pom.xml
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── services/
│   ├── public/
│   └── package.json
│
└── README.md
```

## Installation and Setup

### Prerequisites

Install the following:

- Java JDK 21
- Node.js and npm
- PostgreSQL
- Maven
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Shirish456/dynamic-data-dashboard-builder.git

cd dynamic-data-dashboard-builder
```

### 2. Database Configuration

Create a PostgreSQL database:

```sql
CREATE DATABASE dashboard_db;
```

Configure the following environment variables:

```text
DB_PASSWORD=your_database_password
JWT_SECRET=your_secure_jwt_secret
```

The backend database configuration is maintained in:

`backend/src/main/resources/application.properties`

Example:

```properties
spring.application.name=dashboard-builder
server.port=8080

spring.datasource.url=jdbc:postgresql://localhost:5432/dashboard_db
spring.datasource.username=postgres
spring.datasource.password=${DB_PASSWORD}

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
```

Keep actual credentials outside the repository.

### 3. Run the Backend

```bash
cd backend

mvn clean install

mvn spring-boot:run
```

Backend URL:

`http://localhost:8080`

### 4. Run the Frontend

Open another terminal:

```bash
cd frontend

npm install

npm run dev
```

Frontend URL:

`http://localhost:5173`

## API Documentation

The project uses Swagger UI for interactive REST API documentation.

Once the backend is running, open:

`http://localhost:8080/swagger-ui/index.html`

OpenAPI JSON:

`http://localhost:8080/v3/api-docs`

Protected endpoints use JWT Bearer authentication.

## Dashboard Export

The application supports two export formats.

### CSV Export

```http
GET /api/dashboards/{dashboardId}/export/csv
```

### Excel Export

```http
GET /api/dashboards/{dashboardId}/export/excel
```

Excel exports include dashboard information and individual sheets for widget data.

Both export endpoints validate dashboard ownership.

## Testing

### Backend Tests

```bash
cd backend

mvn clean test
```

### Frontend Production Build

```bash
cd frontend

npm run build
```

### Latest Verification

| Test | Result |
|---|---|
| Backend automated tests | 19 passed |
| Backend failures | 0 |
| Backend errors | 0 |
| Frontend production build | Successful |
| CSV export | Successful |
| Excel export | Successful |
| Swagger UI | Successful |
| JWT Swagger authentication | Successful |

## Security

- JWT-based authentication.
- Password hashing using BCrypt.
- User-specific resource ownership validation.
- Protected REST API endpoints.
- Stateless session management.

## Future Enhancements

- Advanced dashboard customization.
- PDF dashboard export.
- More visualization options.
- Improved chart performance and optimization.
- Cloud deployment.
- Real-time data updates.

## Author

**Shirish**

Computer Engineering

GitHub: [Shirish456](https://github.com/Shirish456)

---

**Dynamic Data Dashboard Builder – Transforming datasets into meaningful visual insights.**