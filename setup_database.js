#!/usr/bin/env node

/**
 * Quick Database Setup Script
 * 
 * This script sets up the database schema and seed data for the
 * Inter-Ministry Data Exchange System with authentication features.
 * 
 * Usage:
 *   node setup_database.js
 *   npm run setup-db
 */

const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Database configuration
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  port: process.env.DB_PORT || 3306,
  multipleStatements: true,
  ssl: false
  }
};


// SQL statements for schema creation
const createSchemaSQL = `
-- Create database if not exists
CREATE DATABASE IF NOT EXISTS inter_ministry_db 
CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE inter_ministry_db;

-- Ministries table
CREATE TABLE IF NOT EXISTS ministries (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Users table
CREATE TABLE IF NOT EXISTS users (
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

-- Password reset tokens table
CREATE TABLE IF NOT EXISTS password_resets (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    reset_token_hash VARCHAR(255) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_expires_at (expires_at)
);

-- Data requests table
CREATE TABLE IF NOT EXISTS data_requests (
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

-- Access logs table
CREATE TABLE IF NOT EXISTS access_logs (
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
`;

// Sample data
const ministriesData = [
    ['MoHA', 'Ministry of Home Affairs - Responsible for internal security, immigration, and civil registration'],
    ['MoH', 'Ministry of Health - Responsible for public health, medical services, and healthcare policy'],
    ['MoE', 'Ministry of Education - Responsible for education policy, schools, and academic standards'],
    ['MoFA', 'Ministry of Foreign Affairs - Responsible for international relations and diplomatic affairs']
];

const usersData = [
    ['admin_moha', 'admin@moha.gov', 'System Administrator', 'admin', 1],
    ['health_officer', 'officer@moh.gov', 'Health Data Officer', 'staff', 2],
    ['education_staff', 'staff@moe.gov', 'Education Staff Member', 'staff', 3],
    ['foreign_staff', 'staff@mofa.gov', 'Foreign Affairs Staff', 'staff', 4]
];

const dataRequestsData = [
    [1, 2, 'document', 'Request for health statistics data for population analysis and security planning', 'REQ001', 'pending'],
    [2, 3, 'dataset', 'Sharing student health records for school health programs and vaccination tracking', 'REQ002', 'approved'],
    [3, 4, 'report', 'Educational statistics for international cooperation and student exchange programs', 'REQ003', 'pending'],
    [4, 1, 'form', 'Visa application data for security clearance and background verification', 'REQ004', 'completed']
];

async function setupDatabase() {
    let connection;
    
    try {
        console.log('🚀 Setting up Inter-Ministry Data Exchange System Database...');
        
        // Create connection without database specified
        connection = await mysql.createConnection(dbConfig);
        
        // Create schema
        console.log('📊 Creating database schema...');
        await connection.execute(createSchemaSQL);
        console.log('✅ Database schema created successfully');
        
        // Switch to the created database
        await connection.execute('USE inter_ministry_db');
        
        // Check if data already exists
        const [existingMinistries] = await connection.execute('SELECT COUNT(*) as count FROM ministries');
        
        if (existingMinistries[0].count === 0) {
            // Insert ministries
            console.log('🏛️ Inserting ministries...');
            const ministryInsertSQL = 'INSERT INTO ministries (name, description) VALUES (?, ?)';
            for (const [name, description] of ministriesData) {
                await connection.execute(ministryInsertSQL, [name, description]);
            }
            console.log(`✅ Inserted ${ministriesData.length} ministries`);
            
            // Create users
            console.log('👥 Creating users...');
            const adminPassword = 'admin123';
            const passwordHash = await bcrypt.hash(adminPassword, 12);
            
            const userInsertSQL = `
                INSERT INTO users (username, email, password_hash, full_name, role, ministry_id) 
                VALUES (?, ?, ?, ?, ?, ?)
            `;
            
            for (const [username, email, fullName, role, ministryId] of usersData) {
                await connection.execute(userInsertSQL, [
                    username, 
                    email, 
                    passwordHash, // All users get the same password for demo
                    fullName, 
                    role, 
                    ministryId
                ]);
            }
            console.log(`✅ Created ${usersData.length} users (Password: ${adminPassword})`);
            
            // Insert sample data requests
            console.log('📋 Inserting sample data requests...');
            const requestInsertSQL = `
                INSERT INTO data_requests (from_ministry_id, to_ministry_id, request_type, purpose, record_id, status) 
                VALUES (?, ?, ?, ?, ?, ?)
            `;
            for (const [fromId, toId, type, purpose, recordId, status] of dataRequestsData) {
                await connection.execute(requestInsertSQL, [fromId, toId, type, purpose, recordId, status]);
            }
            console.log(`✅ Inserted ${dataRequestsData.length} data requests`);
            
            // Insert sample access logs
            console.log('📝 Inserting sample access logs...');
            const logInsertSQL = 'INSERT INTO access_logs (user_id, request_id, action) VALUES (?, ?, ?)';
            for (let i = 1; i <= dataRequestsData.length; i++) {
                await connection.execute(logInsertSQL, [1, i, i === 1 ? 'create' : 'view']);
            }
            console.log(`✅ Inserted ${dataRequestsData.length} access logs`);
            
        } else {
            console.log('ℹ️ Database already contains data, skipping insertion');
        }
        
        // Display summary
        console.log('\n🎉 Database setup completed successfully!');
        console.log('\n📊 Database Summary:');
        
        const [ministryCount] = await connection.execute('SELECT COUNT(*) as count FROM ministries');
        const [userCount] = await connection.execute('SELECT COUNT(*) as count FROM users');
        const [requestCount] = await connection.execute('SELECT COUNT(*) as count FROM data_requests');
        const [logCount] = await connection.execute('SELECT COUNT(*) as count FROM access_logs');
        
        console.log(`   Ministries: ${ministryCount[0].count}`);
        console.log(`   Users: ${userCount[0].count}`);
        console.log(`   Data Requests: ${requestCount[0].count}`);
        console.log(`   Access Logs: ${logCount[0].count}`);
        
        console.log('\n🔑 Login Credentials:');
        console.log('   Admin (MoHA): admin_moha / admin123');
        console.log('   Health Officer: health_officer / admin123');
        console.log('   Education Staff: education_staff / admin123');
        console.log('   Foreign Staff: foreign_staff / admin123');
        
        console.log('\n🏛️ Ministry Information:');
        const [ministries] = await connection.execute('SELECT id, name, description FROM ministries ORDER BY id');
        ministries.forEach(ministry => {
            console.log(`   ${ministry.id}: ${ministry.name} - ${ministry.description.substring(0, 60)}...`);
        });
        
        console.log('\n🔐 Authentication Features:');
        console.log('   ✅ JWT-based authentication');
        console.log('   ✅ Role-based access control (admin, staff)');
        console.log('   ✅ Password reset functionality');
        console.log('   ✅ Bcrypt password hashing');
        console.log('   ✅ Comprehensive audit logging');
        
        console.log('\n🌐 Next Steps:');
        console.log('   1. Update your .env file with database credentials');
        console.log('   2. Run: npm install');
        console.log('   3. Start the application: npm run dev');
        console.log('   4. Access login page: http://localhost:3000/login.html');
        console.log('   5. Access main app: http://localhost:3000');
        
    } catch (error) {
        console.error('❌ Database setup failed:', error.message);
        process.exit(1);
    } finally {
        if (connection) {
            await connection.end();
        }
    }
}

// Run setup if this file is executed directly
if (require.main === module) {
    setupDatabase()
        .then(() => {
            console.log('\n✅ Setup process completed');
            process.exit(0);
        })
        .catch((error) => {
            console.error('\n❌ Setup process failed:', error);
            process.exit(1);
        });
}

module.exports = { setupDatabase }; 