# HorsePower Car Rental System Microservice Architecture

## Vehicle Service

Purpose:

The Vehicle Service manages all vehicles available for rental. It stores vehicle details, rental rates, vehicle categories, and current availability status.

Main data:

- vehicle_id: VARCHAR(50), unique vehicle identifier
- brand: VARCHAR(50), vehicle manufacturer
- model: VARCHAR(50), vehicle model name
- plate_number: VARCHAR(20), vehicle registration number
- vehicle_type: VARCHAR(30), vehicle category
- daily_rental_price: DECIMAL(10,2), rental price per day
- availability_status: VARCHAR(30), current vehicle availability

Main endpoints:

- GET /health
- GET /vehicles
- GET /vehicles/:id
- POST /vehicles
- PUT /vehicles/:id
- DELETE /vehicles/:id

Port:

- Host port: 3001
- Container port: 3000

## Customer Service

Purpose:

The Customer Service manages customer profiles and driving licence information. It stores the customer details required before a rental can be created.

Main data:

- customer_id: VARCHAR(50), unique customer identifier
- full_name: VARCHAR(200), customer full name
- email: VARCHAR(100), customer email address
- phone: VARCHAR(30), customer contact number
- driving_license_number: VARCHAR(50), customer driving licence number
- customer_status: VARCHAR(20), current customer status

Main endpoints:

- GET /health
- GET /customers
- GET /customers/:id
- POST /customers
- PUT /customers/:id
- DELETE /customers/:id

Port:

- Host port: 3002
- Container port: 3000

## Rental Service

Purpose:

The Rental Service manages vehicle bookings, active rentals, returns, cancellations, rental periods, and total rental cost. It connects a customer record with a vehicle record.

Main data:

- rental_id: VARCHAR(50), unique rental identifier
- vehicle_id: VARCHAR(50), selected vehicle identifier
- customer_id: VARCHAR(50), customer identifier
- start_date: DATETIME, rental start date and time
- end_date: DATETIME, rental end date and time
- total_cost: DECIMAL(10,2), total rental amount
- rental_status: VARCHAR(50), current rental status

Main endpoints:

- GET /health
- GET /rentals
- GET /rentals/:id
- POST /rentals
- PUT /rentals/:id/return
- PUT /rentals/:id/cancel

Port:

- Host port: 3003
- Container port: 3000