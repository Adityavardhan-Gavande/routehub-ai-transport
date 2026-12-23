CREATE DATABASE IF NOT EXISTS routehub_db;
USE routehub_db;

-- Users table for Real Authentication & Registration
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    company VARCHAR(100),
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE DATABASE IF NOT EXISTS routehub_db;
USE routehub_db;

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    company VARCHAR(255),
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

USE routehub_db;

-- Trucks table mein naye professional ERP columns add karein
ALTER TABLE trucks ADD COLUMN phone_number VARCHAR(20);
ALTER TABLE trucks ADD COLUMN material_description VARCHAR(150);
ALTER TABLE trucks ADD COLUMN freight_amount DECIMAL(10,2) DEFAULT 0.00;

USE routehub_db;

ALTER TABLE stocks ADD COLUMN IF NOT EXISTS alert_threshold FLOAT DEFAULT 50.0;

CREATE TABLE IF NOT EXISTS stocks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    company_name VARCHAR(100),
    item_name VARCHAR(150) NOT NULL,
    quantity DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    unit_price DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    warehouse_location VARCHAR(150),
    supplier_phone VARCHAR(20),
    status VARCHAR(50) DEFAULT 'In Stock',
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS stocks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT DEFAULT 1,
    company_name VARCHAR(255),
    item_name VARCHAR(255) NOT NULL,
    quantity FLOAT DEFAULT 0,
    unit_price FLOAT DEFAULT 0,
    warehouse_location VARCHAR(255),
    supplier_phone VARCHAR(50),
    status VARCHAR(50) DEFAULT 'In Stock',
    alert_threshold FLOAT DEFAULT 50.0
);

ALTER TABLE stocks ADD COLUMN company_name VARCHAR(255);
ALTER TABLE stocks ADD COLUMN unit_price FLOAT DEFAULT 0;
ALTER TABLE stocks ADD COLUMN warehouse_location VARCHAR(255);
ALTER TABLE stocks ADD COLUMN supplier_phone VARCHAR(50);
ALTER TABLE stocks ADD COLUMN status VARCHAR(50) DEFAULT 'In Stock';
ALTER TABLE stocks ADD COLUMN alert_threshold FLOAT DEFAULT 50.0;

USE routehub_db; -- Apna database name yahan likhein
SHOW TABLES;
SELECT * FROM users;

CREATE TABLE IF NOT EXISTS billing_invoices (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    client_name VARCHAR(255) NOT NULL,
    invoice_number VARCHAR(100),
    product_description TEXT,
    quantity DECIMAL(10,2) DEFAULT 1.00,
    unit_price DECIMAL(10,2) DEFAULT 0.00,
    amount DECIMAL(10,2) NOT NULL,
    custom_field TEXT,
    bill_photo_path TEXT,
    status VARCHAR(50) DEFAULT 'pending_receive',
    due_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
USE routehub_db;

CREATE TABLE IF NOT EXISTS billing_invoices (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    client_name VARCHAR(255) NOT NULL,
    invoice_number VARCHAR(100),
    product_description TEXT,
    quantity DECIMAL(10,2) DEFAULT 1.00,
    unit_price DECIMAL(10,2) DEFAULT 0.00,
    amount DECIMAL(10,2) NOT NULL,
    custom_field TEXT,
    bill_photo_path TEXT,
    status VARCHAR(50) DEFAULT 'pending_receive',
    due_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

USE routehub_db;

DROP TABLE IF EXISTS billing_invoices;

CREATE TABLE billing_invoices (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    client_name VARCHAR(255) NOT NULL,
    invoice_number VARCHAR(100),
    product_description TEXT,
    quantity DECIMAL(10,2) DEFAULT 1.00,
    unit_price DECIMAL(10,2) DEFAULT 0.00,
    amount DECIMAL(10,2) NOT NULL,
    custom_field TEXT,
    bill_photo_path TEXT,
    status VARCHAR(50) DEFAULT 'pending_receive',
    due_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

USE routehub_db;
ALTER TABLE users ADD COLUMN phone VARCHAR(20);
USE routehub_db;
ALTER TABLE users 
ADD COLUMN gstin VARCHAR(50),
ADD COLUMN address TEXT,
ADD COLUMN currency VARCHAR(10) DEFAULT 'INR';

USE routehub_db;
DESCRIBE transactions;
ALTER TABLE transactions ADD COLUMN user_id INT DEFAULT 1;

USE routehub_db;
ALTER TABLE trucks ADD COLUMN truck_date VARCHAR(50);
DESCRIBE stocks;
ALTER TABLE stocks ADD COLUMN stock_date VARCHAR(50);

USE routehub_db;
ALTER TABLE billing_invoices MODIFY COLUMN bill_photo_path LONGTEXT;