-- Use the database created by Docker Compose environment variables
USE horsepower_db;

-- Create customers table
CREATE TABLE IF NOT EXISTS customers (
  customer_id VARCHAR(50) PRIMARY KEY,
  full_name VARCHAR(200) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  phone VARCHAR(30),
  driving_license_number VARCHAR(50) NOT NULL UNIQUE,
  customer_status VARCHAR(20) NOT NULL
);

-- Seed sample customers (only insert if table is empty)
INSERT IGNORE INTO customers (customer_id, full_name, email, phone, driving_license_number, customer_status) VALUES
  ('CUS-001', 'Jeff Jeff', 'jeff@example.com', '0123456789', 'DL-1001', 'active'),
  ('CUS-002', 'Elio Jeff', 'elio@example.com', '0198765432', 'DL-1002', 'active'),
  ('CUS-003', 'Bob Bobson', 'bob@example.com', '0172233445', 'DL-1003', 'active'),
  ('CUS-004', 'Holi Day', 'holi@example.com', '0167788990', 'DL-1004', 'inactive');

CREATE TABLE IF NOT EXISTS auth_users (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id VARCHAR(50),
  email VARCHAR(100) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('customer', 'staff', 'admin') NOT NULL DEFAULT 'customer',
  account_status VARCHAR(20) NOT NULL DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(customer_id)
);