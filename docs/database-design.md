
# Database Design – Dynamic Data Dashboard Builder

## 1. Database Overview

Database Name: dashboard_db
Database System: PostgreSQL
ORM: Spring Data JPA

The database stores users, workspaces, dashboards
and widget configurations.

## 2. Main Entities

### User
Stores registered application users.

Primary Key: user_id

Attributes:
- user_id
- name
- email
- password_hash
- created_at

### Workspace
Stores user workspaces.

Primary Key: workspace_id
Foreign Key: owner_id references User

Attributes:
- workspace_id
- name
- owner_id
- created_at

### Dashboard
Stores dashboards belonging to workspaces.

Primary Key: dashboard_id
Foreign Key: workspace_id references Workspace

Attributes:
- dashboard_id
- workspace_id
- title
- description
- created_at

### WidgetConfig
Stores dashboard widget configurations.

Primary Key: widget_id
Foreign Key: dashboard_id references Dashboard

Attributes:
- widget_id
- dashboard_id
- title
- chart_type
- configuration

## 3. Entity Relationships

1. User to Workspace: One-to-Many
2. Workspace to Dashboard: One-to-Many
3. Dashboard to WidgetConfig: One-to-Many

## 4. Database Technology

PostgreSQL is used as the relational database.

Spring Data JPA will be used for database
operations and entity management.

## 5. Data Integrity

- Primary keys uniquely identify records.
- Foreign keys maintain relationships.
- Email addresses should be unique.
- Required fields should use NOT NULL constraints.
- Passwords must be stored as secure hashes.

## 6. Future Enhancements

- Dataset management
- Workspace membership
- Dynamic metric configurations
- Dashboard sharing
- Data export history
