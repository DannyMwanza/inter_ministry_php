# Inter-Ministry Data Exchange System

A secure, web-based data exchange platform designed for government ministries to securely share and manage data with role-based access control and comprehensive audit logging.

## 🚀 Features

### 🔐 Security & Authentication
- **JWT-based authentication** with secure token management
- **Role-based access control** (Admin, Ministry Admin, Data Officer, Viewer)
- **Password hashing** using bcrypt with salt rounds
- **Session management** with automatic token refresh
- **CORS protection** and rate limiting
- **Helmet.js** security headers

### 🏛️ Ministry Management
- **Ministry registration** and profile management
- **Contact information** tracking
- **Active/inactive status** management
- **Ministry-specific user management**

### 📊 Data Exchange
- **Secure data sharing** between ministries
- **Multiple data types** (Documents, Datasets, Reports, Forms)
- **Approval workflow** with status tracking
- **File upload support** with size and type validation
- **Exchange history** and audit trails

### 👥 User Management
- **User registration** and profile management
- **Role assignment** and permission management
- **Ministry association** and access control
- **Account status** management (Active/Inactive)

### 📈 Dashboard & Analytics
- **Real-time statistics** and metrics
- **Exchange status** distribution
- **Ministry activity** tracking
- **User activity** monitoring

### 🔍 Audit & Compliance
- **Comprehensive audit logging** for all actions
- **User activity tracking** with timestamps
- **IP address logging** for security
- **Data access history** for compliance

## 🛠️ Technology Stack

### Backend
- **Node.js** with Express.js framework
- **MySQL** database with connection pooling
- **JWT** for authentication
- **bcryptjs** for password hashing
- **Express Validator** for input validation
- **Helmet.js** for security headers
- **CORS** for cross-origin resource sharing

### Frontend
- **HTML5** with semantic markup
- **CSS3** with custom properties and animations
- **JavaScript (ES6+)** with modern syntax
- **Bootstrap 5** for responsive design
- **Bootstrap Icons** for consistent iconography

### Database
- **MySQL 8.0+** with InnoDB engine
- **Connection pooling** for performance
- **Foreign key constraints** for data integrity
- **JSON fields** for flexible data storage

## 📋 Prerequisites

Before running this application, ensure you have:

- **Node.js** (v16.0.0 or higher)
- **MySQL** (v8.0.0 or higher)
- **npm** or **yarn** package manager
- **Git** for version control

## 🚀 Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd inter-ministry-data-exchange
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Database Setup

#### Create MySQL Database
```sql
CREATE DATABASE inter_ministry_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

#### Configure Database Connection
Copy the environment file and update the database credentials:

```bash
cp env.example .env
```

Edit `.env` file with your database configuration:
```env
DB_HOST=localhost
DB_USER=your_username
DB_PASSWORD=your_password
DB_NAME=inter_ministry_db
DB_PORT=3306
```

### 4. Environment Configuration

Update the `.env` file with your specific configuration:

```env
# JWT Secret (Generate a strong secret for production)
JWT_SECRET=your-super-secret-jwt-key-here

# Server Configuration
NODE_ENV=development
PORT=3000

# CORS Origins (Add your domain for production)
ALLOWED_ORIGINS=http://localhost:3000,https://yourdomain.com
```

### 5. Initialize Database

The application will automatically create all necessary tables and sample data on first run. The default admin user will be created with:

- **Username**: `admin`
- **Password**: `admin123`

⚠️ **Important**: Change the default admin password immediately after first login!

### 6. Start the Application

#### Development Mode
```bash
npm run dev
```

#### Production Mode
```bash
npm start
```

The application will be available at `http://localhost:3000`

## 🗄️ Database Schema

### Core Tables

#### Users
- User authentication and profile information
- Role-based permissions and ministry associations
- Account status and activity tracking

#### Ministries
- Ministry information and contact details
- Active/inactive status management
- Code-based identification system

#### Data Exchanges
- Data sharing requests and approvals
- File metadata and status tracking
- Source and target ministry relationships

#### Audit Logs
- Comprehensive action logging
- User activity tracking
- Security and compliance monitoring

## 🔐 User Roles & Permissions

### Admin
- **Full system access** and management
- **User management** across all ministries
- **Ministry creation** and management
- **System configuration** and monitoring

### Ministry Admin
- **Ministry-specific user management**
- **Data exchange approval** for their ministry
- **Ministry profile** management
- **Limited system access**

### Data Officer
- **Data exchange requests** creation
- **File upload** and management
- **Exchange status** monitoring
- **Ministry-specific access**

### Viewer
- **Read-only access** to authorized data
- **Exchange status** viewing
- **Limited functionality**

## 📱 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/change-password` - Change password
- `POST /api/auth/refresh` - Refresh JWT token
- `POST /api/auth/logout` - User logout

### Users
- `GET /api/users` - Get all users (Admin only)
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user (Admin only)
- `GET /api/users/stats/overview` - User statistics

### Ministries
- `GET /api/ministries` - Get all ministries
- `GET /api/ministries/:id` - Get ministry by ID
- `POST /api/ministries` - Create ministry (Admin only)
- `PUT /api/ministries/:id` - Update ministry
- `DELETE /api/ministries/:id` - Delete ministry (Admin only)
- `GET /api/ministries/:id/stats` - Ministry statistics

### Data Exchanges
- `GET /api/data` - Get data exchanges
- `GET /api/data/:id` - Get exchange by ID
- `POST /api/data` - Create exchange request
- `PUT /api/data/:id` - Update exchange
- `PUT /api/data/:id/approve` - Approve/reject exchange
- `DELETE /api/data/:id` - Delete exchange
- `GET /api/data/stats/overview` - Exchange statistics

## 🚀 Deployment

### Production Considerations

1. **Environment Variables**
   - Use strong, unique JWT secrets
   - Configure proper CORS origins
   - Set appropriate rate limits

2. **Database Security**
   - Use dedicated database user with limited permissions
   - Enable SSL connections
   - Regular backup procedures

3. **SSL/HTTPS**
   - Configure SSL certificates
   - Enable HTTPS redirects
   - Secure cookie settings

4. **Monitoring & Logging**
   - Implement application monitoring
   - Set up error tracking
   - Configure log rotation

### Docker Deployment

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

### PM2 Process Management

```bash
npm install -g pm2
pm2 start server.js --name "inter-ministry-app"
pm2 startup
pm2 save
```

## 🔧 Configuration Options

### Security Settings
- JWT token expiration time
- Password complexity requirements
- Rate limiting thresholds
- CORS policy configuration

### Database Settings
- Connection pool size
- Query timeout settings
- Reconnection policies
- SSL configuration

### File Upload Settings
- Maximum file size limits
- Allowed file types
- Storage path configuration
- Cleanup policies

## 🧪 Testing

### API Testing
```bash
# Test health endpoint
curl http://localhost:3000/api/health

# Test authentication
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

### Database Testing
```sql
-- Check table creation
SHOW TABLES;

-- Verify sample data
SELECT * FROM users WHERE role = 'admin';
SELECT * FROM ministries;
```

## 📚 API Documentation

### Request Headers
```http
Authorization: Bearer <jwt-token>
Content-Type: application/json
```

### Response Format
```json
{
  "success": true,
  "data": {},
  "message": "Operation successful"
}
```

### Error Handling
```json
{
  "error": "Error description",
  "message": "Detailed error message",
  "statusCode": 400
}
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:

- Create an issue in the repository
- Contact the development team
- Check the documentation

## 🔄 Version History

### v1.0.0
- Initial release
- Core authentication system
- Ministry management
- Data exchange functionality
- User role management
- Audit logging system

## 📝 Changelog

### v1.0.0 (Current)
- ✅ JWT authentication system
- ✅ Role-based access control
- ✅ Ministry management
- ✅ Data exchange workflow
- ✅ User management
- ✅ Audit logging
- ✅ Responsive web interface
- ✅ RESTful API endpoints
- ✅ Security features
- ✅ Database schema

## 🎯 Roadmap

### Future Versions
- [ ] File upload and storage
- [ ] Email notifications
- [ ] Advanced reporting
- [ ] Mobile application
- [ ] API rate limiting dashboard
- [ ] Multi-language support
- [ ] Advanced search and filtering
- [ ] Data export functionality
- [ ] Integration APIs
- [ ] Performance monitoring

---

**Note**: This system is designed for government use and includes enterprise-level security features. Always follow your organization's security policies and ensure proper deployment procedures are followed. 