-- Use the database created by Docker Compose environment variables
USE horsepower_db;

-- Create rentals table
CREATE TABLE IF NOT EXISTS rentals (
  rental_id VARCHAR(50) PRIMARY KEY,
  vehicle_id VARCHAR(50) NOT NULL,
  customer_id VARCHAR(50) NOT NULL,
  start_date DATETIME NOT NULL,
  end_date DATETIME NOT NULL,
  total_cost DECIMAL(10,2) NOT NULL,
  rental_status VARCHAR(50) NOT NULL,

  FOREIGN KEY (vehicle_id) REFERENCES vehicles(vehicle_id),
  FOREIGN KEY (customer_id) REFERENCES customers(customer_id)
);

-- Seed sample rentals (only insert if table is empty)
INSERT IGNORE INTO rentals (rental_id, vehicle_id, customer_id, start_date, end_date, total_cost, rental_status) VALUES
  ('RNT-001', 'VEH-001', 'CUS-001', '2026-07-12 09:00:00', '2026-07-14 09:00:00', 300.00, 'active'),
  ('RNT-002', 'VEH-002', 'CUS-002', '2026-07-15 10:30:00', '2026-07-18 10:30:00', 600.00, 'completed'),
  ('RNT-003', 'VEH-003', 'CUS-003', '2026-07-20 08:00:00', '2026-07-22 08:00:00', 380.00, 'reserved'),
  ('RNT-004', 'VEH-004', 'CUS-004', '2026-07-25 14:00:00', '2026-07-28 14:00:00', 750.00, 'cancelled');