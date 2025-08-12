# 🚀 Production Deployment Guide

## Overview
This guide provides step-by-step instructions for deploying the Inter-Ministry Data Exchange System to production on https://icudspace.icu.

## 📋 Prerequisites

### System Requirements
- **OS**: Ubuntu 20.04 LTS or higher
- **RAM**: Minimum 2GB (4GB recommended)
- **Storage**: Minimum 20GB free space
- **CPU**: 2 cores minimum
- **Domain**: icudspace.icu configured with DNS

### Required Accounts
- **Domain Registrar**: Access to icudspace.icu DNS settings
- **VPS/Server**: Root access to Ubuntu server
- **Email Service**: SMTP credentials (Gmail, SendGrid, etc.)

## 🔧 Server Setup

### 1. Initial Server Configuration

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Set timezone
sudo timedatectl set-timezone UTC

# Create deployment user
sudo adduser deploy
sudo usermod -aG sudo deploy
```

### 2. Install Essential Software

```bash
# Install Node.js 18.x
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PM2 globally
sudo npm install -g pm2

# Install MySQL
sudo apt install mysql-server -y

# Install Nginx
sudo apt install nginx -y

# Install Certbot for SSL
sudo apt install certbot python3-certbot-nginx -y
```

## 🗄️ Database Setup

### 1. Secure MySQL Installation

```bash
# Secure MySQL
sudo mysql_secure_installation

# Access MySQL
sudo mysql

# Create database and user
CREATE DATABASE inter_ministry_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'inter_ministry_user'@'localhost' IDENTIFIED BY 'YOUR_SECURE_PASSWORD';
GRANT ALL PRIVILEGES ON inter_ministry_db.* TO 'inter_ministry_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### 2. Database Configuration

```bash
# Test connection
mysql -u inter_ministry_user -p inter_ministry_db
```

## 🌐 Nginx Configuration

### 1. Create Nginx Site Configuration

```bash
sudo nano /etc/nginx/sites-available/icudspace.icu
```

**Configuration Content:**
```nginx
server {
    listen 80;
    server_name icudspace.icu www.icudspace.icu;
    
    # Redirect HTTP to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name icudspace.icu www.icudspace.icu;
    
    # SSL Configuration
    ssl_certificate /etc/letsencrypt/live/icudspace.icu/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/icudspace.icu/privkey.pem;
    
    # Security Headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;
    add_header X-Frame-Options DENY always;
    add_header X-Content-Type-Options nosniff always;
    add_header X-XSS-Protection "1; mode=block" always;
    
    # Root directory
    root /var/www/icudspace.icu/public;
    index index.html;
    
    # API proxy
    location /api/ {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    # Static files
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

### 2. Enable Site and Test

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/icudspace.icu /etc/nginx/sites-enabled/

# Remove default
sudo rm /etc/nginx/sites-enabled/default

# Test configuration
sudo nginx -t

# Reload Nginx
sudo systemctl reload nginx
```

## 🔒 SSL Certificate Setup

### 1. Obtain SSL Certificate

```bash
# Stop Nginx temporarily
sudo systemctl stop nginx

# Get certificate
sudo certbot certonly --standalone \
    --email admin@icudspace.icu \
    --agree-tos \
    --no-eff-email \
    --domains icudspace.icu,www.icudspace.icu

# Start Nginx
sudo systemctl start nginx
```

### 2. Auto-renewal Setup

```bash
# Test renewal
sudo certbot renew --dry-run

# Add to crontab
sudo crontab -e

# Add this line:
0 12 * * * /usr/bin/certbot renew --quiet
```

## 📱 Application Deployment

### 1. Create Application Directory

```bash
# Create directories
sudo mkdir -p /var/www/icudspace.icu
sudo mkdir -p /var/log/inter-ministry
sudo mkdir -p /var/backups/inter-ministry

# Set permissions
sudo chown -R deploy:www-data /var/www/icudspace.icu
sudo chmod -R 755 /var/www/icudspace.icu
```

### 2. Deploy Application Code

```bash
# Navigate to app directory
cd /var/www/icudspace.icu

# Clone repository
sudo -u deploy git clone https://github.com/your-org/inter-ministry-data-exchange.git .

# Install dependencies
sudo -u deploy npm ci --production
```

### 3. Environment Configuration

```bash
# Create production environment file
sudo -u deploy nano .env
```

**Production .env Content:**
```env
# ========================================
# PRODUCTION ENVIRONMENT CONFIGURATION
# ========================================
NODE_ENV=production
APP_VERSION=1.0.0
PORT=3000
HTTPS_PORT=3443

# Database Configuration
DB_HOST=localhost
DB_USER=inter_ministry_user
DB_PASSWORD=YOUR_DB_PASSWORD_HERE
DB_NAME=inter_ministry_db
DB_PORT=3306
DB_CONNECTION_LIMIT=20
DB_ACQUIRE_TIMEOUT=60000
DB_TIMEOUT=60000

# JWT & Authentication
JWT_SECRET=YOUR_SUPER_SECURE_JWT_SECRET_KEY_HERE_MINIMUM_32_CHARACTERS
JWT_EXPIRES_IN=24h
JWT_REFRESH_EXPIRES_IN=7d
PASSWORD_RESET_EXPIRES_IN=1h

# Security Configuration
SESSION_SECRET=YOUR_SESSION_SECRET_KEY_HERE
ALLOWED_ORIGINS=https://icudspace.icu,https://www.icudspace.icu
MAX_FILE_SIZE=10mb
UPLOAD_PATH=./uploads

# SSL/TLS Configuration
FORCE_HTTPS=true

# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
SMTP_SECURE=true
SMTP_FROM=noreply@icudspace.icu

# Logging Configuration
LOG_LEVEL=info
LOG_FILE=./logs/app.log
LOG_MAX_SIZE=10m
LOG_MAX_FILES=5

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
AUTH_RATE_LIMIT_MAX=5
STRICT_RATE_LIMIT_MAX=10

# Performance & Caching
CACHE_TTL=300
MAX_CONCURRENT_REQUESTS=50
REQUEST_TIMEOUT=30000

# Monitoring & Health Checks
HEALTH_CHECK_INTERVAL=30000
ENABLE_METRICS=true
METRICS_PORT=9090

# Backup & Maintenance
BACKUP_ENABLED=true
BACKUP_SCHEDULE=0 2 * * *
BACKUP_RETENTION_DAYS=30
MAINTENANCE_MODE=false
```

### 4. Generate Secure Secrets

```bash
# Generate JWT secret
JWT_SECRET=$(openssl rand -base64 64)
echo "JWT_SECRET=$JWT_SECRET"

# Generate session secret
SESSION_SECRET=$(openssl rand -base64 64)
echo "SESSION_SECRET=$SESSION_SECRET"

# Update .env file with generated secrets
sudo -u deploy sed -i "s/YOUR_SUPER_SECURE_JWT_SECRET_KEY_HERE_MINIMUM_32_CHARACTERS/$JWT_SECRET/" .env
sudo -u deploy sed -i "s/YOUR_SESSION_SECRET_KEY_HERE/$SESSION_SECRET/" .env
```

## 🚀 PM2 Process Management

### 1. Create PM2 Ecosystem File

```bash
# Create ecosystem configuration
sudo -u deploy nano ecosystem.config.js
```

**PM2 Configuration:**
```javascript
module.exports = {
  apps: [{
    name: 'inter-ministry-app',
    script: 'start.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    env_production: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true,
    max_memory_restart: '1G',
    min_uptime: '10s',
    max_restarts: 10,
    restart_delay: 4000,
    kill_timeout: 5000,
    wait_ready: true,
    listen_timeout: 8000,
    autorestart: true,
    watch: false,
    ignore_watch: ['node_modules', 'logs', 'uploads'],
    merge_logs: true,
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z'
  }]
};
```

### 2. Start Application

```bash
# Navigate to app directory
cd /var/www/icudspace.icu

# Start application
sudo -u deploy pm2 start ecosystem.config.js --env production

# Save PM2 configuration
sudo -u deploy pm2 save

# Setup PM2 startup script
sudo -u deploy pm2 startup
```

## 🗄️ Database Initialization

### 1. Run Database Setup

```bash
# Navigate to app directory
cd /var/www/icudspace.icu

# Initialize database
sudo -u deploy npm run setup-db

# Verify tables created
mysql -u inter_ministry_user -p inter_ministry_db -e "SHOW TABLES;"
```

### 2. Verify Sample Data

```bash
# Check ministries
mysql -u inter_ministry_user -p inter_ministry_db -e "SELECT * FROM ministries;"

# Check users
mysql -u inter_ministry_user -p inter_ministry_db -e "SELECT username, role, ministry_id FROM users;"
```

## 🔐 Security Configuration

### 1. Firewall Setup

```bash
# Install UFW
sudo apt install ufw -y

# Configure firewall
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow ssh
sudo ufw allow 'Nginx Full'
sudo ufw --force enable
```

### 2. Fail2ban Configuration

```bash
# Install fail2ban
sudo apt install fail2ban -y

# Create configuration
sudo nano /etc/fail2ban/jail.local
```

**Fail2ban Configuration:**
```ini
[DEFAULT]
bantime = 3600
findtime = 600
maxretry = 3

[sshd]
enabled = true
port = ssh
filter = sshd
logpath = /var/log/auth.log
maxretry = 3

[nginx-http-auth]
enabled = true
filter = nginx-http-auth
port = http,https
logpath = /var/log/nginx/error.log
maxretry = 3
```

```bash
# Restart fail2ban
sudo systemctl restart fail2ban
sudo systemctl enable fail2ban
```

## 📊 Monitoring & Logging

### 1. Log Rotation

```bash
# Create logrotate configuration
sudo nano /etc/logrotate.d/inter-ministry
```

**Logrotate Configuration:**
```
/var/www/icudspace.icu/logs/*.log {
    daily
    missingok
    rotate 30
    compress
    delaycompress
    notifempty
    create 644 www-data www-data
    postrotate
        pm2 reloadLogs
    endscript
}
```

### 2. Backup Script

```bash
# Create backup script
sudo nano /usr/local/bin/backup-inter-ministry.sh
```

**Backup Script:**
```bash
#!/bin/bash
BACKUP_DIR="/var/backups/inter-ministry"
APP_DIR="/var/www/icudspace.icu"
DATE=$(date +%Y%m%d_%H%M%S)

# Create backup directory
mkdir -p $BACKUP_DIR

# Backup database
mysqldump -u inter_ministry_user -p inter_ministry_db > $BACKUP_DIR/db_backup_$DATE.sql

# Backup application files
tar -czf $BACKUP_DIR/app_backup_$DATE.tar.gz -C $APP_DIR .

# Remove old backups (keep last 30 days)
find $BACKUP_DIR -name "*.sql" -mtime +30 -delete
find $BACKUP_DIR -name "*.tar.gz" -mtime +30 -delete

echo "Backup completed: $DATE"
```

```bash
# Make executable
sudo chmod +x /usr/local/bin/backup-inter-ministry.sh

# Add to crontab
sudo crontab -e

# Add this line:
0 2 * * * /usr/local/bin/backup-inter-ministry.sh
```

## ✅ Deployment Verification

### 1. Health Checks

```bash
# Test application health
curl -k https://icudspace.icu/api/health

# Test SSL certificate
curl -I https://icudspace.icu

# Check PM2 status
pm2 status
pm2 logs inter-ministry-app
```

### 2. Functionality Tests

```bash
# Test database connection
mysql -u inter_ministry_user -p inter_ministry_db -e "SELECT 1;"

# Test file permissions
ls -la /var/www/icudspace.icu/
ls -la /var/log/inter-ministry/
```

## 🔧 Maintenance & Updates

### 1. Application Updates

```bash
# Navigate to app directory
cd /var/www/icudspace.icu

# Pull latest changes
sudo -u deploy git pull origin main

# Install dependencies
sudo -u deploy npm ci --production

# Restart application
sudo -u deploy pm2 restart inter-ministry-app
```

### 2. Database Backups

```bash
# Manual backup
sudo /usr/local/bin/backup-inter-ministry.sh

# Verify backup
ls -la /var/backups/inter-ministry/
```

### 3. Log Monitoring

```bash
# View application logs
pm2 logs inter-ministry-app

# View Nginx logs
sudo tail -f /var/log/nginx/icudspace.icu.access.log
sudo tail -f /var/log/nginx/icudspace.icu.error.log

# View system logs
sudo journalctl -u nginx -f
sudo journalctl -u mysql -f
```

## 🚨 Troubleshooting

### Common Issues

#### 1. Application Not Starting
```bash
# Check PM2 logs
pm2 logs inter-ministry-app

# Check application logs
tail -f /var/www/icudspace.icu/logs/app.log

# Verify environment variables
cat /var/www/icudspace.icu/.env
```

#### 2. Database Connection Issues
```bash
# Test MySQL connection
mysql -u inter_ministry_user -p inter_ministry_db

# Check MySQL status
sudo systemctl status mysql

# Check MySQL logs
sudo tail -f /var/log/mysql/error.log
```

#### 3. SSL Certificate Issues
```bash
# Check certificate status
sudo certbot certificates

# Renew certificate manually
sudo certbot renew

# Test SSL configuration
sudo nginx -t
```

#### 4. Nginx Issues
```bash
# Test configuration
sudo nginx -t

# Check Nginx status
sudo systemctl status nginx

# Check error logs
sudo tail -f /var/log/nginx/error.log
```

## 📞 Support & Maintenance

### Contact Information
- **Technical Support**: admin@icudspace.icu
- **Emergency Contact**: [Your Emergency Contact]
- **Documentation**: [Your Documentation URL]

### Maintenance Schedule
- **Daily**: Log monitoring and health checks
- **Weekly**: Performance monitoring and optimization
- **Monthly**: Security updates and backups verification
- **Quarterly**: Full system audit and maintenance

### Emergency Procedures
1. **System Down**: Check PM2 status and restart if needed
2. **Database Issues**: Restore from latest backup
3. **Security Breach**: Block affected IPs and review logs
4. **SSL Expiry**: Renew certificates immediately

## 🎯 Performance Optimization

### 1. Nginx Optimization
```nginx
# Add to nginx.conf
worker_processes auto;
worker_connections 1024;
keepalive_timeout 65;
gzip on;
gzip_types text/plain text/css application/json application/javascript;
```

### 2. MySQL Optimization
```sql
-- Add to my.cnf
innodb_buffer_pool_size = 1G
innodb_log_file_size = 256M
query_cache_size = 128M
max_connections = 200
```

### 3. Node.js Optimization
```javascript
// PM2 cluster mode
instances: 'max'
exec_mode: 'cluster'
```

## 🔒 Security Checklist

- [ ] Firewall configured and enabled
- [ ] SSL certificates installed and auto-renewing
- [ ] Database secured with strong passwords
- [ ] Application secrets generated and stored securely
- [ ] Rate limiting configured
- [ ] Input validation implemented
- [ ] SQL injection prevention active
- [ ] XSS protection enabled
- [ ] CORS properly configured
- [ ] Security headers implemented
- [ ] Fail2ban configured
- [ ] Regular backups scheduled
- [ ] Monitoring and alerting active
- [ ] Access logs enabled
- [ ] Security audit logging active

## 📈 Monitoring & Metrics

### 1. Application Metrics
- Response times
- Error rates
- Request volume
- User activity

### 2. System Metrics
- CPU usage
- Memory usage
- Disk space
- Network traffic

### 3. Security Metrics
- Failed login attempts
- Suspicious activity
- Rate limit violations
- Security events

## 🎉 Deployment Complete!

Your Inter-Ministry Data Exchange System is now running securely at:
- **Main Application**: https://icudspace.icu
- **Dashboard**: https://icudspace.icu/dashboard.html
- **Reports**: https://icudspace.icu/reports.html
- **Health Check**: https://icudspace.icu/api/health

**Default Admin Credentials:**
- Username: `admin_moha`
- Password: `admin123`

**Important Next Steps:**
1. Change default admin password immediately
2. Configure email notifications
3. Set up monitoring alerts
4. Test all functionality
5. Schedule regular maintenance
6. Document any custom configurations

For ongoing support and maintenance, refer to the troubleshooting section and contact the technical team. 