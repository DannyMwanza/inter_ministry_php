-- Inter-Ministry Data Exchange System Database Schema
-- Based on the provided ERD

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

-- Insert sample ministries
INSERT INTO ministries (name, description) VALUES
('MoHA', 'Ministry of Home Affairs - Responsible for internal security, immigration, and civil registration'),
('MoH', 'Ministry of Health - Responsible for public health, medical services, and healthcare policy'),
('MoE', 'Ministry of Education - Responsible for education policy, schools, and academic standards'),
('MoFA', 'Ministry of Foreign Affairs - Responsible for international relations and diplomatic affairs');

-- Insert admin user for MoHA
INSERT INTO users (username, email, password_hash, full_name, role, ministry_id) VALUES
('admin_moha', 'admin@moha.gov', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RK.s5uKGi', 'System Administrator', 'admin', 1);
-- Password: admin123

-- Insert sample staff users
INSERT INTO users (username, email, password_hash, full_name, role, ministry_id) VALUES
('health_officer', 'officer@moh.gov', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RK.s5uKGi', 'Health Data Officer', 'staff', 2),
('education_staff', 'staff@moe.gov', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RK.s5uKGi', 'Education Staff Member', 'staff', 3),
('foreign_staff', 'staff@mofa.gov', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RK.s5uKGi', 'Foreign Affairs Staff', 'staff', 4);
-- All passwords: admin123

-- Insert sample data requests
INSERT INTO data_requests (from_ministry_id, to_ministry_id, request_type, purpose, record_id, status) VALUES
(1, 2, 'document', 'Request for health statistics data for population analysis', 'REQ001', 'pending'),
(2, 3, 'dataset', 'Sharing student health records for school health programs', 'REQ002', 'approved'),
(3, 4, 'report', 'Educational statistics for international cooperation', 'REQ003', 'pending'),
(4, 1, 'form', 'Visa application data for security clearance', 'REQ004', 'completed');

-- Insert sample access logs
INSERT INTO access_logs (user_id, request_id, action) VALUES
(1, 1, 'create'),
(1, 2, 'view'),
(1, 3, 'view'),
(1, 4, 'view'); 