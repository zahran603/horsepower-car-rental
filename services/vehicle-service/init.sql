-- Use the database created by Docker Compose environment variables
USE horsepower_db;

-- Create vehicles table
CREATE TABLE IF NOT EXISTS vehicles (
  vehicle_id VARCHAR(50) PRIMARY KEY,
  brand VARCHAR(50) NOT NULL,
  model VARCHAR(50) NOT NULL,
  plate_number VARCHAR(20) NOT NULL UNIQUE,
  vehicle_type VARCHAR(30) NOT NULL,
  daily_rental_price DECIMAL(10,2) NOT NULL,
  availability_status VARCHAR(30) NOT NULL
);

-- Seed sample vehicles (only insert if table is empty)
INSERT IGNORE INTO vehicles (vehicle_id, brand, model, plate_number, vehicle_type, daily_rental_price, availability_status) VALUES
  ('VEH-001', 'Perodua', 'Myvi', 'VAA1234', 'Hatchback', 150.00, 'rented'),
  ('VEH-002', 'Toyota', 'Corolla', 'ABC1222', 'Sedan', 200.00, 'available'),
  ('VEH-003', 'Honda', 'City', 'WXY5678', 'Sedan', 190.00, 'reserved'),
  ('VEH-004', 'Proton', 'X50', 'JKT8899', 'SUV', 250.00, 'available'),
  ('VEH-005', 'Perodua', 'Ativa', 'BPL4321', 'SUV', 220.00, 'available'),
  ('VEH-006', 'Toyota', 'Vios', 'QWE1122', 'Sedan', 180.00, 'available');