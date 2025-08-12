# Authentication System Documentation

## Overview
The Inter-Ministry Data Exchange System implements a comprehensive authentication system with JWT tokens, role-based access control, and password reset functionality.

## 🔐 Security Features

### Password Security
- **Bcrypt hashing** with 12 salt rounds
- **Minimum password length** of 6 characters
- **Secure password reset** with time-limited tokens

### JWT Authentication
- **24-hour token expiration**
- **Automatic token refresh** capability
- **Secure token storage** in localStorage
- **Token validation** on every request

### Role-Based Access Control
- **Admin**: Full system access and management
- **Staff**: Ministry-specific data access and operations

## 📱 API Endpoints

### Authentication Routes

#### 1. User Registration
```http
POST /api/auth/register
```

**Request Body:**
```json
{
  "username": "john_doe",
  "email": "john@ministry.gov",
  "password": "securepassword123",
  "full_name": "John Doe",
  "role": "staff",
  "ministry_id": 1
}
```

**Response:**
```json
{
  "message": "User registered successfully",
  "user": {
    "id": 5,
    "username": "john_doe",
    "email": "john@ministry.gov",
    "full_name": "John Doe",
    "role": "staff",
    "ministry_id": 1,
    "created_at": "2024-01-15T10:30:00.000Z"
  }
}
```

#### 2. User Login
```http
POST /api/auth/login
```

**Request Body:**
```json
{
  "username": "john_doe",
  "password": "securepassword123"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 5,
    "username": "john_doe",
    "email": "john@ministry.gov",
    "full_name": "John Doe",
    "role": "staff",
    "ministry_id": 1,
    "ministry_name": "MoHA",
    "last_login": "2024-01-15T10:30:00.000Z"
  }
}
```

#### 3. Request Password Reset
```http
POST /api/auth/forgot-password
```

**Request Body:**
```json
{
  "email": "john@ministry.gov"
}
```

**Response:**
```json
{
  "message": "Password reset token generated successfully",
  "resetToken": "a1b2c3d4e5f6...",
  "expiresAt": "2024-01-15T11:30:00.000Z",
  "note": "In production, this token would be sent via email"
}
```

#### 4. Reset Password
```http
POST /api/auth/reset-password
```

**Request Body:**
```json
{
  "resetToken": "a1b2c3d4e5f6...",
  "newPassword": "newsecurepassword123"
}
```

**Response:**
```json
{
  "message": "Password reset successfully"
}
```

#### 5. Get User Profile
```http
GET /api/auth/profile
```

**Headers:**
```http
Authorization: Bearer <jwt-token>
```

**Response:**
```json
{
  "user": {
    "id": 5,
    "username": "john_doe",
    "email": "john@ministry.gov",
    "full_name": "John Doe",
    "role": "staff",
    "ministry_id": 1,
    "ministry_name": "MoHA",
    "is_active": true,
    "last_login": "2024-01-15T10:30:00.000Z",
    "created_at": "2024-01-15T09:00:00.000Z"
  }
}
```

#### 6. Change Password
```http
PUT /api/auth/change-password
```

**Headers:**
```http
Authorization: Bearer <jwt-token>
```

**Request Body:**
```json
{
  "currentPassword": "oldpassword123",
  "newPassword": "newpassword123"
}
```

**Response:**
```json
{
  "message": "Password changed successfully"
}
```

#### 7. Refresh Token
```http
POST /api/auth/refresh
```

**Headers:**
```http
Authorization: Bearer <jwt-token>
```

**Response:**
```json
{
  "message": "Token refreshed successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### 8. Logout
```http
POST /api/auth/logout
```

**Headers:**
```http
Authorization: Bearer <jwt-token>
```

**Response:**
```json
{
  "message": "Logout successful"
}
```

## 🛡️ Middleware Usage

### Authentication Middleware

#### 1. Verify Token (Required for protected routes)
```javascript
const { verifyToken } = require('../middleware/auth');

router.get('/protected-route', verifyToken, (req, res) => {
  // req.user contains authenticated user information
  res.json({ user: req.user });
});
```

#### 2. Role-Based Access Control
```javascript
const { requireRole } = require('../middleware/auth');

// Require specific role
router.get('/admin-only', requireRole('admin'), (req, res) => {
  res.json({ message: 'Admin access granted' });
});

// Require one of multiple roles
router.get('/staff-or-admin', requireRole(['admin', 'staff']), (req, res) => {
  res.json({ message: 'Staff or admin access granted' });
});
```

#### 3. Ministry Access Control
```javascript
const { requireMinistryAccess } = require('../middleware/auth');

router.get('/ministry/:ministryId/data', 
  verifyToken, 
  requireMinistryAccess('ministryId'), 
  (req, res) => {
    res.json({ message: 'Ministry access granted' });
  }
);
```

#### 4. Quick Role Checks
```javascript
const { isAdmin, isStaffOrAdmin } = require('../middleware/auth');

// Check if user is admin
router.get('/admin-dashboard', isAdmin, (req, res) => {
  res.json({ message: 'Admin dashboard' });
});

// Check if user is staff or admin
router.get('/staff-dashboard', isStaffOrAdmin, (req, res) => {
  res.json({ message: 'Staff dashboard' });
});
```

#### 5. Optional Authentication
```javascript
const { optionalAuth } = require('../middleware/auth');

router.get('/public-data', optionalAuth, (req, res) => {
  // req.user will be set if token exists, undefined otherwise
  const isAuthenticated = !!req.user;
  res.json({ 
    data: 'Public data',
    isAuthenticated,
    user: req.user || null
  });
});
```

### Complete Route Example
```javascript
const express = require('express');
const { 
  verifyToken, 
  requireRole, 
  requireMinistryAccess 
} = require('../middleware/auth');

const router = express.Router();

// Public route
router.get('/public', (req, res) => {
  res.json({ message: 'Public access' });
});

// Staff and admin only
router.get('/staff-data', 
  verifyToken, 
  requireRole(['admin', 'staff']), 
  (req, res) => {
    res.json({ message: 'Staff data access' });
  }
);

// Admin only with ministry access
router.get('/ministry/:ministryId/users', 
  verifyToken, 
  requireRole('admin'), 
  requireMinistryAccess('ministryId'), 
  (req, res) => {
    res.json({ message: 'Ministry user management' });
  }
);
```

## 🔒 Security Headers

The system automatically includes security headers via Helmet.js:

- **X-Content-Type-Options**: Prevents MIME type sniffing
- **X-Frame-Options**: Prevents clickjacking
- **X-XSS-Protection**: Enables XSS filtering
- **Strict-Transport-Security**: Enforces HTTPS
- **Content-Security-Policy**: Controls resource loading

## 📊 Database Schema

### Users Table
```sql
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    ministry_id INT NOT NULL,
    role ENUM('admin', 'staff') NOT NULL DEFAULT 'staff',
    is_active BOOLEAN DEFAULT TRUE,
    last_login DATETIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (ministry_id) REFERENCES ministries(id) ON DELETE CASCADE
);
```

### Password Resets Table
```sql
CREATE TABLE password_resets (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    reset_token_hash VARCHAR(255) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_expires_at (expires_at)
);
```

### Access Logs Table
```sql
CREATE TABLE access_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    request_id INT,
    action ENUM('view', 'create', 'update', 'delete', 'approve', 'reject', 'login', 'logout', 'password_reset') NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (request_id) REFERENCES data_requests(id) ON DELETE SET NULL
);
```

## 🚀 Frontend Integration

### Login Form
The system includes a complete login form at `/login.html` with:

- **Modern responsive design**
- **Password visibility toggle**
- **Remember me functionality**
- **Password reset flow**
- **Demo credentials display**

### JavaScript Authentication
```javascript
// Check if user is authenticated
if (authSystem.isAuthenticated()) {
  // User is logged in
  const user = authSystem.getCurrentUser();
  console.log('Welcome,', user.full_name);
}

// Make authenticated API calls
const token = localStorage.getItem('token');
const response = await fetch('/api/protected-route', {
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
});

// Handle token expiration
if (response.status === 401) {
  authSystem.logout();
}
```

### Token Management
```javascript
// Store token on login
localStorage.setItem('token', response.token);

// Include token in requests
const headers = {
  'Authorization': `Bearer ${localStorage.getItem('token')}`,
  'Content-Type': 'application/json'
};

// Remove token on logout
localStorage.removeItem('token');
```

## 🔧 Configuration

### Environment Variables
```env
# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-here

# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=inter_ministry_db
DB_PORT=3306

# Security Configuration
NODE_ENV=production
CORS_ORIGINS=https://yourdomain.com
```

### JWT Secret Generation
```bash
# Generate a secure JWT secret
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

## 🧪 Testing

### Test Authentication Endpoints
```bash
# Test login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin_moha","password":"admin123"}'

# Test protected route
curl -X GET http://localhost:3000/api/auth/profile \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Test password reset
curl -X POST http://localhost:3000/api/auth/forgot-password \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@moha.gov"}'
```

### Test Middleware
```javascript
// Test role-based access
const testAdminAccess = async () => {
  const response = await fetch('/api/admin-route', {
    headers: {
      'Authorization': `Bearer ${adminToken}`
    }
  });
  console.log('Admin access:', response.ok);
};

// Test ministry access
const testMinistryAccess = async () => {
  const response = await fetch('/api/ministry/1/data', {
    headers: {
      'Authorization': `Bearer ${userToken}`
    }
  });
  console.log('Ministry access:', response.ok);
};
```

## 🚨 Security Best Practices

### 1. Token Security
- **Never store JWT in localStorage** for production (use httpOnly cookies)
- **Implement token rotation** for sensitive applications
- **Set appropriate expiration times** based on security requirements

### 2. Password Security
- **Enforce strong password policies** (length, complexity, history)
- **Implement account lockout** after failed attempts
- **Use rate limiting** for authentication endpoints

### 3. Access Control
- **Principle of least privilege** - grant minimum required access
- **Regular access reviews** and role audits
- **Session timeout** for inactive users

### 4. Audit Logging
- **Log all authentication events** (login, logout, password changes)
- **Monitor failed login attempts** for security threats
- **Regular log analysis** for suspicious activity

## 🔄 Token Refresh Strategy

### Automatic Refresh
```javascript
// Check token expiration before each request
const checkTokenExpiration = () => {
  const token = localStorage.getItem('token');
  if (token) {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const expirationTime = payload.exp * 1000;
    const currentTime = Date.now();
    
    // Refresh if token expires in next 5 minutes
    if (expirationTime - currentTime < 300000) {
      authSystem.refreshToken();
    }
  }
};

// Call before each API request
checkTokenExpiration();
```

### Interceptor Pattern
```javascript
// Axios interceptor for automatic token refresh
axios.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response.status === 401) {
      const refreshed = await authSystem.refreshToken();
      if (refreshed) {
        // Retry original request
        return axios.request(error.config);
      } else {
        authSystem.logout();
      }
    }
    return Promise.reject(error);
  }
);
```

## 📱 Mobile Considerations

### Responsive Design
- **Mobile-first approach** for authentication forms
- **Touch-friendly input fields** and buttons
- **Biometric authentication** support (fingerprint, face ID)

### Offline Support
- **Token caching** for offline access
- **Graceful degradation** when network is unavailable
- **Background sync** for pending operations

## 🔍 Troubleshooting

### Common Issues

#### 1. Token Expired
```javascript
// Check token expiration
const token = localStorage.getItem('token');
if (token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    console.log('Token expires:', new Date(payload.exp * 1000));
  } catch (error) {
    console.error('Invalid token format');
  }
}
```

#### 2. CORS Issues
```javascript
// Ensure CORS is properly configured
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
  credentials: true
}));
```

#### 3. Database Connection
```javascript
// Test database connection
const testConnection = async () => {
  try {
    await pool.getConnection();
    console.log('Database connected');
  } catch (error) {
    console.error('Database connection failed:', error);
  }
};
```

### Debug Mode
```javascript
// Enable debug logging
if (process.env.NODE_ENV === 'development') {
  console.log('JWT Payload:', decoded);
  console.log('User Object:', req.user);
  console.log('Request Headers:', req.headers);
}
```

## 📚 Additional Resources

- [JWT.io](https://jwt.io/) - JWT token debugger and documentation
- [Bcrypt.js](https://github.com/dcodeIO/bcrypt.js/) - Password hashing library
- [Express.js Security](https://expressjs.com/en/advanced/security.html) - Security best practices
- [OWASP Authentication](https://owasp.org/www-project-cheat-sheets/cheatsheets/Authentication_Cheat_Sheet.html) - Security guidelines 