# Data Request System Documentation

## Overview
The Data Request System is a comprehensive solution for managing inter-ministry data exchange requests. It provides secure, role-based access control with full audit logging for compliance and transparency.

## 🚀 **Features**

### **Core Functionality**
- **Create Data Requests**: Submit requests to other ministries
- **View Incoming Requests**: See requests sent to your ministry
- **View Outgoing Requests**: Track requests you've sent
- **Approve/Reject Requests**: Process incoming requests
- **Edit/Delete Requests**: Manage your pending requests
- **Status Tracking**: Monitor request lifecycle

### **Security & Compliance**
- **JWT Authentication**: Secure access control
- **Role-Based Permissions**: Ministry-specific access
- **Audit Logging**: Complete action tracking
- **Input Validation**: Data integrity protection

## 📱 **Frontend Interface**

### **Main Dashboard** (`/requests.html`)
- **Statistics Cards**: Overview of request counts
- **Tabbed Interface**: Separate views for incoming/outgoing
- **Filter Controls**: Status-based filtering
- **Responsive Design**: Mobile-friendly interface

### **Interactive Elements**
- **Create Request Modal**: Form for new requests
- **Request Details Modal**: Full request information
- **Action Modals**: Approve/reject with notes
- **Real-time Updates**: Live data refresh

## 🔌 **API Endpoints**

### **1. Create Data Request**
```http
POST /api/requests
```

**Request Body:**
```json
{
  "to_ministry_id": 2,
  "request_type": "document",
  "purpose": "Request for health statistics data for population analysis and security planning",
  "record_id": "HEALTH-STATS-2024"
}
```

**Response:**
```json
{
  "message": "Data request created successfully",
  "request": {
    "id": 5,
    "from_ministry_id": 1,
    "to_ministry_id": 2,
    "request_type": "document",
    "purpose": "Request for health statistics data...",
    "record_id": "HEALTH-STATS-2024",
    "status": "pending",
    "created_at": "2024-01-15T10:30:00.000Z",
    "from_ministry_name": "MoHA",
    "to_ministry_name": "MoH"
  }
}
```

### **2. Get Incoming Requests**
```http
GET /api/requests/incoming?status=pending&page=1&limit=10
```

**Query Parameters:**
- `status` (optional): Filter by status (pending, approved, rejected, completed)
- `page` (optional): Page number for pagination
- `limit` (optional): Items per page (default: 10)

**Response:**
```json
{
  "requests": [
    {
      "id": 1,
      "from_ministry_id": 2,
      "to_ministry_id": 1,
      "request_type": "dataset",
      "purpose": "Request for population data...",
      "record_id": "POP-2024",
      "status": "pending",
      "created_at": "2024-01-15T09:00:00.000Z",
      "from_ministry_name": "MoH",
      "to_ministry_name": "MoHA",
      "requester_name": "Dr. Jane Smith",
      "requester_username": "jane_smith"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "totalPages": 3
  }
}
```

### **3. Get Outgoing Requests**
```http
GET /api/requests/outgoing?status=approved&page=1&limit=10
```

**Response:** Same structure as incoming requests, but shows requests sent by your ministry.

### **4. Get Request Details**
```http
GET /api/requests/1
```

**Response:**
```json
{
  "request": {
    "id": 1,
    "from_ministry_id": 2,
    "to_ministry_id": 1,
    "request_type": "dataset",
    "purpose": "Request for population data...",
    "record_id": "POP-2024",
    "status": "pending",
    "created_at": "2024-01-15T09:00:00.000Z",
    "updated_at": "2024-01-15T09:00:00.000Z",
    "from_ministry_name": "MoH",
    "to_ministry_name": "MoHA",
    "requester_name": "Dr. Jane Smith",
    "requester_username": "jane_smith"
  }
}
```

### **5. Approve Request**
```http
PUT /api/requests/1/approve
```

**Request Body:**
```json
{
  "notes": "Approved for population analysis purposes"
}
```

**Response:**
```json
{
  "message": "Request approved successfully",
  "request": {
    "id": 1,
    "status": "approved",
    "updated_at": "2024-01-15T11:00:00.000Z"
  }
}
```

### **6. Reject Request**
```http
PUT /api/requests/1/reject
```

**Request Body:**
```json
{
  "reason": "Data not available for the requested time period"
}
```

**Response:**
```json
{
  "message": "Request rejected successfully",
  "request": {
    "id": 1,
    "status": "rejected",
    "updated_at": "2024-01-15T11:00:00.000Z"
  },
  "reason": "Data not available for the requested time period"
}
```

### **7. Update Request**
```http
PUT /api/requests/1
```

**Request Body:**
```json
{
  "purpose": "Updated purpose for the data request",
  "record_id": "UPDATED-RECORD-ID"
}
```

**Response:**
```json
{
  "message": "Request updated successfully",
  "request": {
    "id": 1,
    "purpose": "Updated purpose for the data request",
    "record_id": "UPDATED-RECORD-ID",
    "updated_at": "2024-01-15T11:30:00.000Z"
  }
}
```

### **8. Delete Request**
```http
DELETE /api/requests/1
```

**Response:**
```json
{
  "message": "Request deleted successfully"
}
```

### **9. Get Statistics**
```http
GET /api/requests/stats/overview
```

**Response:**
```json
{
  "statistics": {
    "total_requests": 25,
    "pending_requests": 8,
    "approved_requests": 12,
    "rejected_requests": 3,
    "completed_requests": 2,
    "outgoing_requests": 15,
    "incoming_requests": 10
  },
  "recentActivity": [
    {
      "action": "approve",
      "timestamp": "2024-01-15T11:00:00.000Z",
      "request_id": 1,
      "request_type": "dataset",
      "purpose": "Population data request",
      "user_name": "John Doe",
      "ministry_name": "MoHA"
    }
  ]
}
```

## 🗄️ **Database Schema**

### **Data Requests Table**
```sql
CREATE TABLE data_requests (
    id INT PRIMARY KEY AUTO_INCREMENT,
    from_ministry_id INT NOT NULL,
    to_ministry_id INT NOT NULL,
    request_type ENUM('document', 'dataset', 'report', 'form', 'other') NOT NULL,
    purpose TEXT NOT NULL,
    record_id VARCHAR(100),
    status ENUM('pending', 'approved', 'rejected', 'completed') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (from_ministry_id) REFERENCES ministries(id) ON DELETE CASCADE,
    FOREIGN KEY (to_ministry_id) REFERENCES ministries(id) ON DELETE CASCADE,
    INDEX idx_from_ministry (from_ministry_id),
    INDEX idx_to_ministry (to_ministry_id),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
);
```

### **Access Logs Table**
```sql
CREATE TABLE access_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    request_id INT,
    action ENUM('view', 'create', 'update', 'delete', 'approve', 'reject', 'login', 'logout', 'password_reset') NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (request_id) REFERENCES data_requests(id) ON DELETE SET NULL,
    INDEX idx_user_id (user_id),
    INDEX idx_request_id (request_id),
    INDEX idx_timestamp (timestamp)
);
```

## 🔐 **Access Control**

### **Permission Matrix**

| Action | Admin | Staff |
|--------|-------|-------|
| Create Request | ✅ | ✅ |
| View Own Requests | ✅ | ✅ |
| View Ministry Requests | ✅ | ✅ |
| Approve/Reject | ✅ | ✅ |
| Edit Own Requests | ✅ | ✅ |
| Delete Own Requests | ✅ | ✅ |
| View All Requests | ✅ | ❌ |
| Manage All Users | ✅ | ❌ |

### **Ministry Isolation**
- Users can only see requests related to their ministry
- Cannot send requests to their own ministry
- Admin users have access to all ministries

## 📊 **Request Lifecycle**

### **1. Creation**
```
User submits request → Status: Pending → Logged: create
```

### **2. Processing**
```
Ministry reviews request → Approve/Reject → Logged: approve/reject
```

### **3. Completion**
```
Request processed → Status: Completed → Logged: update
```

### **4. Audit Trail**
```
Every action logged with timestamp, user, and request details
```

## 🎨 **Frontend Components**

### **Statistics Cards**
- **Incoming Requests**: Count of requests sent to your ministry
- **Outgoing Requests**: Count of requests you've sent
- **Pending Requests**: Count of requests awaiting action
- **Approved Requests**: Count of approved requests

### **Request Tables**
- **Sortable Columns**: ID, Ministry, Type, Purpose, Status, Date
- **Status Badges**: Color-coded status indicators
- **Action Buttons**: Context-sensitive action buttons
- **Pagination**: Navigate through large datasets

### **Modals**
- **Create Request**: Form for new requests
- **Request Details**: Full request information
- **Action Confirmation**: Approve/reject with notes

## 🚀 **Quick Start**

### **1. Setup Database**
```bash
npm run setup-db
```

### **2. Start Application**
```bash
npm run dev
```

### **3. Access Interface**
- **Main App**: `http://localhost:3000`
- **Requests Page**: `http://localhost:3000/requests.html`
- **Login Page**: `http://localhost:3000/login.html`

### **4. Demo Credentials**
- **Admin**: `admin_moha` / `admin123`
- **Staff**: `health_officer` / `admin123`

## 🔧 **Configuration**

### **Environment Variables**
```env
# Database
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=inter_ministry_db

# JWT
JWT_SECRET=your-secret-key

# Server
PORT=3000
NODE_ENV=development
```

### **Request Types**
```javascript
const REQUEST_TYPES = [
    'document',    // Official documents
    'dataset',     // Data collections
    'report',      // Analytical reports
    'form',        // Official forms
    'other'        // Miscellaneous
];
```

### **Status Values**
```javascript
const REQUEST_STATUSES = [
    'pending',     // Awaiting review
    'approved',    // Request approved
    'rejected',    // Request denied
    'completed'    // Request fulfilled
];
```

## 📝 **Usage Examples**

### **Create a Health Data Request**
```javascript
const requestData = {
    to_ministry_id: 2, // MoH
    request_type: 'dataset',
    purpose: 'Request for COVID-19 vaccination statistics for security planning',
    record_id: 'COVID-VAX-2024'
};

const response = await fetch('/api/requests', {
    method: 'POST',
    headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
    },
    body: JSON.stringify(requestData)
});
```

### **Approve a Request**
```javascript
const approvalData = {
    notes: 'Approved for national security purposes'
};

const response = await fetch('/api/requests/1/approve', {
    method: 'PUT',
    headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
    },
    body: JSON.stringify(approvalData)
});
```

### **Get Ministry Statistics**
```javascript
const response = await fetch('/api/requests/stats/overview', {
    headers: {
        'Authorization': `Bearer ${token}`
    }
});

const stats = await response.json();
console.log(`Total requests: ${stats.statistics.total_requests}`);
console.log(`Pending: ${stats.statistics.pending_requests}`);
```

## 🧪 **Testing**

### **API Testing with cURL**
```bash
# Create request
curl -X POST http://localhost:3000/api/requests \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"to_ministry_id":2,"request_type":"document","purpose":"Test request"}'

# Get incoming requests
curl -X GET http://localhost:3000/api/requests/incoming \
  -H "Authorization: Bearer YOUR_TOKEN"

# Approve request
curl -X PUT http://localhost:3000/api/requests/1/approve \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"notes":"Test approval"}'
```

### **Frontend Testing**
1. **Login** with demo credentials
2. **Create** a new data request
3. **Switch tabs** to view different request types
4. **Filter** requests by status
5. **View details** of specific requests
6. **Approve/reject** incoming requests
7. **Edit/delete** your own requests

## 🔍 **Troubleshooting**

### **Common Issues**

#### **1. Authentication Errors**
```javascript
// Check token expiration
const token = localStorage.getItem('token');
if (token) {
    const payload = JSON.parse(atob(token.split('.')[1]));
    console.log('Token expires:', new Date(payload.exp * 1000));
}
```

#### **2. Permission Denied**
- Verify user role and ministry assignment
- Check ministry access permissions
- Ensure request ownership for edit/delete operations

#### **3. Database Connection**
```javascript
// Test database connectivity
const response = await fetch('/api/health');
if (response.ok) {
    console.log('Database connected');
}
```

### **Debug Mode**
```javascript
// Enable detailed logging
if (process.env.NODE_ENV === 'development') {
    console.log('Request data:', requestData);
    console.log('User permissions:', userPermissions);
    console.log('Database query:', sqlQuery);
}
```

## 📚 **Additional Resources**

- [Authentication System](./AUTHENTICATION.md) - JWT and user management
- [Database Schema](./DATABASE_SCHEMA.md) - Complete database documentation
- [API Reference](./README.md) - Full API documentation
- [Deployment Guide](./README.md#deployment) - Production setup

## 🎯 **Roadmap**

### **Phase 2 Features**
- **File Attachments**: Support for document uploads
- **Request Templates**: Pre-defined request types
- **Automated Workflows**: Approval chains and notifications
- **Advanced Analytics**: Request trends and reporting
- **API Rate Limiting**: Enhanced security controls

### **Phase 3 Features**
- **Real-time Notifications**: WebSocket integration
- **Mobile App**: Native mobile application
- **Integration APIs**: Third-party system connections
- **Advanced Security**: Multi-factor authentication
- **Compliance Tools**: Audit reports and compliance checks

---

**For support and questions, please refer to the main documentation or contact the development team.** 