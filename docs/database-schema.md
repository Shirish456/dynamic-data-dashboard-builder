# Database Schema Documentation – Dynamic Data Dashboard Builder

## 1. Database Overview

| Parameter | Details |
|---|---|
| Database Name | dashboard_db |
| Database System | PostgreSQL |
| ORM | Spring Data JPA |
| Backend | Java Spring Boot |
| Database Type | Relational Database |

The database stores application users, workspaces, dashboards and widget configurations.

## 2. Database Tables

### 2.1 app_users

Stores registered application users.

**Status:** Already implemented in PostgreSQL.

| Column | Data Type | Constraints | Description |
|---|---|---|---|
| id | BIGINT | Primary Key, Identity | Unique user identifier |
| name | VARCHAR(100) | NOT NULL | User's full name |
| email | VARCHAR(150) | NOT NULL, UNIQUE | User email address |
| password_hash | VARCHAR(255) | NOT NULL | BCrypt encrypted password hash |
| created_at | TIMESTAMP | NOT NULL | Account creation timestamp |

Note: The existing PostgreSQL implementation uses `id` as its primary key, rather than the initially proposed `user_id`.

### 2.2 workspaces

Stores workspaces created by application users.

**Status:** Planned for implementation.

| Column | Data Type | Constraints | Description |
|---|---|---|---|
| workspace_id | BIGINT | Primary Key, Identity | Unique workspace identifier |
| name | VARCHAR(150) | NOT NULL | Workspace name |
| owner_id | BIGINT | Foreign Key, NOT NULL | References app_users(id) |
| created_at | TIMESTAMP | NOT NULL | Workspace creation timestamp |

### 2.3 dashboards

Stores dashboards belonging to individual workspaces.

**Status:** Planned for implementation.

| Column | Data Type | Constraints | Description |
|---|---|---|---|
| dashboard_id | BIGINT | Primary Key, Identity | Unique dashboard identifier |
| workspace_id | BIGINT | Foreign Key, NOT NULL | References workspaces(workspace_id) |
| title | VARCHAR(150) | NOT NULL | Dashboard title |
| description | TEXT | NULL | Dashboard description |
| created_at | TIMESTAMP | NOT NULL | Dashboard creation timestamp |

### 2.4 widget_configs

Stores configurations of dashboard widgets.

**Status:** Planned for implementation.

| Column | Data Type | Constraints | Description |
|---|---|---|---|
| widget_id | BIGINT | Primary Key, Identity | Unique widget identifier |
| dashboard_id | BIGINT | Foreign Key, NOT NULL | References dashboards(dashboard_id) |
| title | VARCHAR(150) | NOT NULL | Widget title |
| chart_type | VARCHAR(50) | NOT NULL | Type of chart |
| configuration | JSONB | NOT NULL | Widget configuration data |

## 3. Entity Relationships

The database contains the following relationships:

1. User to Workspace: One-to-Many.
2. Workspace to Dashboard: One-to-Many.
3. Dashboard to WidgetConfig: One-to-Many.

### Relationship Explanation

- One user can own multiple workspaces.
- One workspace can contain multiple dashboards.
- One dashboard can contain multiple widget configurations.
- Each workspace belongs to one owner.
- Each dashboard belongs to one workspace.
- Each widget configuration belongs to one dashboard.

## 4. Entity Relationship Diagram

```text
+------------------+
|     app_users    |
+------------------+
| PK id            |
| name             |
| email            |
| password_hash    |
| created_at       |
+------------------+
         |
         | 1
         |
         | M
+------------------+
|    workspaces    |
+------------------+
| PK workspace_id  |
| FK owner_id      |
| name             |
| created_at       |
+------------------+
         |
         | 1
         |
         | M
+------------------+
|    dashboards    |
+------------------+
| PK dashboard_id  |
| FK workspace_id  |
| title            |
| description      |
| created_at       |
+------------------+
         |
         | 1
         |
         | M
+------------------+
|  widget_configs  |
+------------------+
| PK widget_id     |
| FK dashboard_id  |
| title            |
| chart_type       |
| configuration   |
+------------------+
```

## 5. Data Integrity and Constraints

The database follows these integrity rules:

1. Primary keys uniquely identify every record.
2. Foreign keys maintain relationships between tables.
3. Email addresses must be unique.
4. Required fields must use NOT NULL constraints.
5. Passwords must be stored as secure BCrypt hashes.
6. Foreign key references must point to existing records.
7. Widget configuration data must be stored in valid JSON format.

## 6. Indexing Strategy

The following indexes are recommended:

| Table | Column | Purpose |
|---|---|---|
| app_users | email | Faster user lookup |
| workspaces | owner_id | Find user workspaces |
| dashboards | workspace_id | Find workspace dashboards |
| widget_configs | dashboard_id | Find dashboard widgets |

Primary keys and unique constraints automatically provide supporting indexes in PostgreSQL.

## 7. Database Technology

- PostgreSQL: Relational database management system.
- Spring Data JPA: Database operations and repository management.
- Hibernate: ORM implementation.
- JSONB: Storage of dynamic widget configuration.

## 8. Future Enhancements

The following features may require additional database tables:

- Dataset management.
- Workspace membership.
- Dynamic metric configurations.
- Dashboard sharing.
- Data export history.

These features are not included in the current implemented schema.

## 9. Conclusion

The database design provides a structured foundation for the Dynamic Data Dashboard Builder.

It supports user management, workspace organization, dashboard creation and dynamic widget configurations. The relational structure maintains data consistency and supports future expansion of the application.