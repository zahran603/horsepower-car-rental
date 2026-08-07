# HorsePower Car Rental System

HorsePower Car Rental System is a microservices-based cloud computing project adapted from the original CloudEats application. The original food ordering system was changed into a car rental system using Docker, REST APIs, database services, authentication, automated testing, logging, and performance monitoring.

## Overview

HorsePower Car Rental System shows how an existing application can be changed into another business domain while still keeping the microservices architecture.

The original CloudEats application was built for food ordering. In this project, the system was modified into a car rental application. The services and data models were updated to support vehicles, customers, and rental transactions.

The main services are:

- Vehicle Service
- Customer Service
- Rental Service
- API Gateway

The API Gateway is the main entry point. It receives client requests and forwards them to the correct microservice.

This project was developed for a Cloud Computing assignment. The purpose is to demonstrate practical implementation of microservices, Docker containers, database integration, API routing, security, automated testing, logging, monitoring, and cloud migration planning.

## Features

HorsePower Car Rental System includes the following features:

- Vehicle information management
- Customer profile management
- Rental transaction management
- REST API communication between services
- API Gateway for request routing
- Docker containerization
- Docker Compose for service management
- MySQL database integration
- MongoDB service
- Redis service
- JWT authentication
- Password hashing
- Role-Based Access Control (RBAC)
- Customer, staff, and admin roles
- Unit testing using Jest
- Continuous Integration using GitHub Actions
- Application logging using Winston
- HTTP request logging using Morgan
- Persistent log storage
- Performance monitoring using Prometheus
- Business and authentication metrics
- Environment variable configuration
- Docker restart policies
- AWS cloud migration planning

## Installation

### Prerequisites

Before running the project, make sure the following are installed:

- Git
- Docker
- Docker Compose
- Node.js, if running outside Docker
- npm, if running tests outside Docker

### Clone the Repository

- Clone the repository: git clone https://github.com/zahran603/horsepower-car-rental.git
- Go to project directory: cd horsepower-car-rental

### Environment Configuration

- Create local environment file: cp .env.example .env
- Open the .env file and update the required values
- Do not commit the .env file because it may contain sensitive information

## Configuration

The project uses environment variables for configuration instead of storing sensitive values directly in the source code.

The .env file contains settings such as:

- MySQL database configuration
- Database username and password
- Service ports
- JWT secret and expiration
- Application logging level

Example variables:

- MYSQL_ROOT_PASSWORD
- MYSQL_DATABASE
- MYSQL_USER
- MYSQL_PASSWORD
- DB_HOST
- DB_NAME
- DB_USER
- DB_PASSWORD
- JWT_SECRET
- JWT_EXPIRES_IN
- LOG_LEVEL

Use .env.example as a template to create your own .env file.

The actual .env file is ignored by Git and should not be committed.

## Usage

- Start the application: docker compose up --build -d
- Check running containers: docker compose ps
- Stop the application: docker compose down
- Remove containers and volumes: docker compose down -v

The -v option should be used carefully because it can remove stored database data.

## Health Check

- API Gateway: curl http://localhost:8000/health
- Vehicle Service: curl http://localhost:3001/health
- Customer Service: curl http://localhost:3002/health
- Rental Service: curl http://localhost:3003/health

A working service should return status ok.

## API

The API Gateway runs on port 8000.

### Vehicle

- GET /api/vehicles

### Customer

- GET /api/customers
- POST /api/customers

### Rental

- GET /api/rentals

### Authentication

- POST /api/auth/register
- POST /api/auth/login

### Administration

- GET /api/admin/users
- GET /api/admin/stats

The administration routes are protected using authentication and Role-Based Access Control.

## Domain Adaptation

HorsePower is adapted from the original CloudEats food ordering application.

Some of the main changes include:

- Food/Menu Service changed into Vehicle Service
- User Service changed into Customer Service
- Order Service changed into Rental Service
- Food data replaced with vehicle information
- Order data replaced with rental transaction data
- Customer information added with driving licence details
- API routes updated for car rental operations
- Service names changed to match the HorsePower project
- CloudEats references removed from the main implementation

### Vehicle Data

Vehicle Service stores information such as:

- vehicle_id
- brand
- model
- plate_number
- vehicle_type
- daily_rental_price
- availability_status

### Customer Data

Customer Service stores information such as:

- customer_id
- full_name
- email
- phone
- driving_license_number
- customer_status

### Rental Data

Rental Service stores information such as:

- rental_id
- customer_id
- vehicle_id
- start_date
- end_date
- total_cost
- rental_status

## System Architecture

HorsePower uses a microservices architecture where each main business function runs as a separate service.

The system contains:

- API Gateway - Port 8000 - Main entry point for API requests
- Vehicle Service - Port 3001 - Handles vehicle information
- Customer Service - Port 3002 - Manages customer information and authentication
- Rental Service - Port 3003 - Handles rental records and transactions
- MySQL - Main relational database
- MongoDB - Port 27017 - NoSQL database service
- Redis - Port 6379 - Cache and in-memory service

All services communicate through the Docker network.

Instead of clients accessing every service directly, requests can go through the API Gateway and are routed to the correct microservice.

## Authentication and Authorization

JWT authentication is used to protect selected API routes.

Users can register using:

- POST /api/auth/register

Users can log in using:

- POST /api/auth/login

After successful login, the system returns a JWT token.

Protected requests use:

- Authorization: Bearer <JWT_TOKEN>

Authentication behaviour includes:

- Missing token returns HTTP 401
- Invalid token returns HTTP 401
- Valid token allows access to the protected endpoint

Role-Based Access Control is also implemented using these roles:

- customer
- staff
- admin

If an authenticated user does not have enough permission, the API returns HTTP 403.

## Running Tests

Vehicle Service unit tests are implemented using Jest.

Run the tests using:

- cd services/vehicle-service
- npm install
- npm test

The test suite checks the rental cost calculation using normal and invalid input values.

## Continuous Integration

GitHub Actions is used for Continuous Integration.

The workflow file is located at:

- .github/workflows/vehicle-service-tests.yml

The workflow automatically installs the required dependencies and runs the Vehicle Service Jest tests when relevant changes are pushed or submitted through a Pull Request.

## Application Logging

Customer Service uses Winston and Morgan for application logging.

The logging system records information such as:

- Service startup
- HTTP requests
- Successful login attempts
- Failed login attempts
- Application warnings
- Application errors

The logging level can be configured using the LOG_LEVEL environment variable.

Generated log files are excluded from Git, while persistent storage is used so previous logs can remain available after container restart.

## Monitoring

Performance monitoring is implemented using Prometheus prom-client.

The monitoring system collects information such as:

- HTTP request totals
- Active requests
- Request duration
- Customer registrations
- Successful login attempts
- Failed login attempts
- HTTP status information

Monitoring endpoints:

- Prometheus metrics: http://localhost:8000/metrics
- JSON metrics: http://localhost:8000/metrics/json
- Monitoring dashboard: http://localhost:8000/metrics.html

## Project Structure

- horsepower-car-rental/
- .github/
- .github/workflows/
- .github/workflows/vehicle-service-tests.yml
- docs/
- docs/cloud-migration-plan.md
- docs/docker-networking-notes.md
- docs/design/
- docs/design/microservice-architecture.md
- frontend/
- frontend/css/
- frontend/html/
- frontend/Dockerfile
- services/
- services/api-gateway/
- services/customer-service/
- services/rental-service/
- services/vehicle-service/
- .env.example
- .gitignore
- docker-compose.yml
- README.md

## Cloud Migration Plan

The proposed AWS cloud migration plan is available in:

- docs/cloud-migration-plan.md

The plan includes AWS service mapping, migration phases, possible blockers, risks, mitigation actions, success criteria, and rollback planning.

This document is only a cloud migration plan. It does not mean the complete application is already deployed to AWS.

## Development Workflow

Development was managed using Git and GitHub.

Larger features were developed using separate branches and Pull Requests before being merged into the main branch.

Examples include:

- Domain adaptation
- Automated testing
- Infrastructure configuration
- JWT authentication
- Role-Based Access Control
- Application logging
- Performance monitoring
- Cloud migration planning

This gives a progressive Git history for the project.

## License

Educational Use Only

This project is provided for educational and academic purposes only.

The source code and documentation may be used for learning, demonstration, and academic review. Commercial use or redistribution outside educational purposes is not allowed without permission from the author.

This project is an academic implementation and is not intended to be used as a production-ready commercial application.

## Acknowledgments

This project is based on the original CloudEats laboratory project provided for the Cloud Computing module and has been adapted into the HorsePower Car Rental System.

The project uses several technologies and open-source libraries, including:

- Docker
- Node.js
- Express.js
- MySQL
- MongoDB
- Redis
- Jest
- Winston
- Morgan
- Prometheus

## Author

- Muhammad Zahran Syamil Atqiya
- Student ID: 0139186

## Academic Project

This project was developed for the Cloud Computing assignment as a domain migration from the original CloudEats application into a Car Rental System.
