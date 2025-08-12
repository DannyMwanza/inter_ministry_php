# Database Schema Documentation

## Overview
This document describes the database schema for the Inter-Ministry Data Exchange System based on the provided ERD.

## Entity Relationship Diagram (ERD)

```
ministries (1) ←→ (many) users
ministries (1) ←→ (many) data_requests (from_ministry_id)
ministries (1) ←→ (many) data_requests (to_ministry_id)
users (1) ←→ (many) access_logs
data_requests (1) ←→ (many) access_logs
```

## Tables

### 1. ministries
Stores information about government ministries.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | INT | PRIMARY KEY, AUTO_INCREMENT | Unique identifier for the ministry |
| `name` | VARCHAR(100) | NOT NULL, UNIQUE | Ministry name (e.g., MoHA, MoH, MoE, MoFA) |
| `description` | TEXT | NULL | Detailed description of ministry responsibilities |
| `created_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Record creation timestamp |
| `updated_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP | Record last update timestamp |

**Indexes:**
- Primary Key: `id`
- Unique: `name`

**Sample Data:**
- MoHA: Ministry of Home Affairs
- MoH: Ministry of Health  
- MoE: Ministry of Education
- MoFA: Ministry of Foreign Affairs

### 2. users
Stores user authentication and profile information.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | INT | PRIMARY KEY, AUTO_INCREMENT | Unique identifier for the user |
| `username` | VARCHAR(50) | NOT NULL, UNIQUE | User's login username |
| `password_hash` | VARCHAR(255) | NOT NULL | Bcrypt hashed password |
| `ministry_id` | INT | NOT NULL, FOREIGN KEY | Reference to ministries.id |
| `role` | ENUM | NOT NULL, DEFAULT 'viewer' | User role: admin, ministry_admin, data_officer, viewer |
| `created_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Record creation timestamp |
| `updated_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP | Record last update timestamp |

**Indexes:**
- Primary Key: `id`
- Unique: `username`
- Foreign Key: `ministry_id` → `ministries.id`
- Index: `ministry_id`, `role`

**Role Definitions:**
- `admin`: Full system access and management
- `ministry_admin`: Ministry-specific user management
- `data_officer`: Data exchange request creation and management
- `viewer`: Read-only access to authorized data

### 3. data_requests
Stores data exchange requests between ministries.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | INT | PRIMARY KEY, AUTO_INCREMENT | Unique identifier for the request |
| `from_ministry_id` | INT | NOT NULL, FOREIGN KEY | Source ministry (ministries.id) |
| `to_ministry_id` | INT | NOT NULL, FOREIGN KEY | Target ministry (ministries.id) |
| `request_type` | ENUM | NOT NULL | Type of data: document, dataset, report, form, other |
| `purpose` | TEXT | NOT NULL | Purpose and justification for the data request |
| `record_id` | VARCHAR(100) | NULL | External record identifier or reference number |
| `status` | ENUM | NOT NULL, DEFAULT 'pending' | Request status: pending, approved, rejected, completed |
| `created_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Request creation timestamp |
| `updated_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP | Request last update timestamp |

**Indexes:**
- Primary Key: `id`
- Foreign Key: `from_ministry_id` → `ministries.id`
- Foreign Key: `to_ministry_id` → `ministries.id`
- Index: `from_ministry_id`, `to_ministry_id`, `status`, `created_at`

**Request Types:**
- `document`: Official documents, reports, certificates
- `dataset`: Structured data, statistics, records
- `report`: Analytical reports, summaries, findings
- `form`: Application forms, surveys, questionnaires
- `other`: Miscellaneous data types

**Status Flow:**
1. `pending` - Request created, awaiting approval
2. `approved` - Request approved by target ministry
3. `rejected` - Request rejected by target ministry
4. `completed` - Data successfully exchanged

### 4. access_logs
Stores comprehensive audit trail of all user actions.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | INT | PRIMARY KEY, AUTO_INCREMENT | Unique identifier for the log entry |
| `user_id` | INT | NOT NULL, FOREIGN KEY | User who performed the action (users.id) |
| `request_id` | INT | NOT NULL, FOREIGN KEY | Data request involved (data_requests.id) |
| `action` | ENUM | NOT NULL | Action performed: view, create, update, delete, approve, reject |
| `timestamp` | TIMESTAMP | NOT NULL, DEFAULT CURRENT_TIMESTAMP | When the action occurred |

**Indexes:**
- Primary Key: `id`
- Foreign Key: `user_id` → `users.id`
- Foreign Key: `request_id` → `data_requests.id`
- Index: `user_id`, `request_id`, `timestamp`

**Action Types:**
- `view`: User viewed a data request
- `create`: User created a new data request
- `update`: User modified an existing request
- `delete`: User deleted a request
- `approve`: User approved a request
- `reject`: User rejected a request

## Relationships

### One-to-Many Relationships

1. **ministries → users**
   - One ministry can have multiple users
   - Each user belongs to exactly one ministry
   - Foreign key: `users.ministry_id` → `ministries.id`

2. **ministries → data_requests (outgoing)**
   - One ministry can send multiple data requests
   - Foreign key: `data_requests.from_ministry_id` → `ministries.id`

3. **ministries → data_requests (incoming)**
   - One ministry can receive multiple data requests
   - Foreign key: `data_requests.to_ministry_id` → `ministries.id`

4. **users → access_logs**
   - One user can have multiple access log entries
   - Foreign key: `access_logs.user_id` → `users.id`

5. **data_requests → access_logs**
   - One data request can have multiple access log entries
   - Foreign key: `access_logs.request_id` → `data_requests.id`

### Many-to-Many Relationships

**ministries ↔ ministries (through data_requests)**
- Ministries can exchange data with multiple other ministries
- Relationship is established through the `data_requests` table
- Both `from_ministry_id` and `to_ministry_id` reference the same `ministries` table

## Data Integrity Constraints

### Foreign Key Constraints
- `users.ministry_id` → `ministries.id` (CASCADE DELETE)
- `data_requests.from_ministry_id` → `ministries.id` (CASCADE DELETE)
- `data_requests.to_ministry_id` → `ministries.id` (CASCADE DELETE)
- `access_logs.user_id` → `users.id` (CASCADE DELETE)
- `access_logs.request_id` → `data_requests.id` (CASCADE DELETE)

### Check Constraints
- `users.role` must be one of: admin, ministry_admin, data_officer, viewer
- `data_requests.request_type` must be one of: document, dataset, report, form, other
- `data_requests.status` must be one of: pending, approved, rejected, completed
- `access_logs.action` must be one of: view, create, update, delete, approve, reject

### Business Rules
1. A user cannot belong to multiple ministries
2. A data request cannot have the same source and target ministry
3. All user actions must be logged in access_logs
4. Data requests have a defined lifecycle from pending to final status

## Performance Considerations

### Indexes
- Primary keys are automatically indexed
- Foreign key columns are indexed for join performance
- Status and timestamp columns are indexed for filtering and sorting
- Composite indexes could be added for complex queries

### Query Optimization
- Use appropriate WHERE clauses on indexed columns
- Limit result sets with LIMIT and OFFSET
- Use JOINs instead of subqueries where possible
- Consider partitioning for large access_logs table

## Security Features

### Data Protection
- Passwords are hashed using bcrypt with salt rounds
- User roles enforce access control at the application level
- All user actions are logged for audit purposes

### Access Control
- Role-based permissions prevent unauthorized access
- Ministry isolation ensures users only access their ministry's data
- Audit logging provides complete visibility into system usage

## Sample Queries

### Get all users in a specific ministry
```sql
SELECT u.*, m.name as ministry_name 
FROM users u 
JOIN ministries m ON u.ministry_id = m.id 
WHERE m.name = 'MoHA';
```

### Get pending requests for a ministry
```sql
SELECT dr.*, 
       fm.name as from_ministry, 
       tm.name as to_ministry
FROM data_requests dr
JOIN ministries fm ON dr.from_ministry_id = fm.id
JOIN ministries tm ON dr.to_ministry_id = tm.id
WHERE dr.to_ministry_id = ? AND dr.status = 'pending';
```

### Get user activity log
```sql
SELECT al.*, u.username, dr.purpose
FROM access_logs al
JOIN users u ON al.user_id = u.id
JOIN data_requests dr ON al.request_id = dr.id
WHERE al.user_id = ?
ORDER BY al.timestamp DESC;
```

### Get ministry statistics
```sql
SELECT 
    m.name,
    COUNT(DISTINCT u.id) as user_count,
    COUNT(DISTINCT CASE WHEN dr.from_ministry_id = m.id THEN dr.id END) as outgoing_requests,
    COUNT(DISTINCT CASE WHEN dr.to_ministry_id = m.id THEN dr.id END) as incoming_requests
FROM ministries m
LEFT JOIN users u ON m.id = u.ministry_id
LEFT JOIN data_requests dr ON m.id IN (dr.from_ministry_id, dr.to_ministry_id)
GROUP BY m.id, m.name;
```

## Migration and Maintenance

### Adding New Columns
- Use ALTER TABLE statements for schema changes
- Consider backward compatibility for existing applications
- Update related application code and validation logic

### Data Backup
- Regular backups of all tables
- Consider point-in-time recovery for audit logs
- Test restore procedures regularly

### Performance Monitoring
- Monitor query execution times
- Track table sizes and growth rates
- Analyze index usage and effectiveness
- Consider archiving old access logs 