# HorsePower Cloud Migration Plan

## 1. Current Deployment Observation

All HorsePower services are deployed in Docker containers using Docker Compose.

The application currently is running on one Ubuntu virtual machine. Vehicle Service, Customer Service, Rental Service, API Gateway, MySQL, MongoDB, and Redis are started together by using Docker Compose.

Environment variables are already used for service configuration, database credentials, and JWT configuration.

## 2. AWS Service Mapping

### Vehicle Service

Current component:
Node.js Docker container

AWS service:
Amazon ECS or AWS App Runner

Reason:
The service can run in managed container environment, so it needs less manual server maintenance.

### Customer Service

Current component:
Node.js Docker container

AWS service:
Amazon ECS or AWS App Runner

Reason:
The Customer Service can run separately from the local virtual machine while AWS manages the container infrastructure.

### Rental Service

Current component:
Node.js Docker container

AWS service:
Amazon ECS or AWS App Runner

Reason:
The Rental Service can be deployed as managed container and can be scaled later if the requests become higher.

### API Gateway

Current component:
Node.js API Gateway container

AWS service:
Amazon API Gateway

Reason:
AWS API Gateway can manage API routing, HTTPS, traffic control, and access for backend services.

### MySQL

Current component:
MySQL Docker container

AWS service:
Amazon RDS for MySQL

Reason:
The relational database can run separately from application containers, and database management becomes easier.

### MongoDB

Current component:
MongoDB Docker container

AWS service:
Amazon DocumentDB

Reason:
The document database can run separately from application containers, so it does not depend on local Docker storage.

### Redis

Current component:
Redis Docker container

AWS service:
Amazon ElastiCache

Reason:
Redis can run as managed cloud service instead of depending on local Docker environment.

### Docker Network

Current component:
horsepower-network

AWS service:
Amazon VPC

Reason:
Amazon VPC provides private network where HorsePower services can communicate securely.

### Environment Secrets

Current component:
.env file and environment variables

AWS service:
AWS Secrets Manager

Reason:
Sensitive credentials can be stored in managed service instead of keeping them directly on the server.

### Logging

Current component:
Winston structured logging

AWS service:
Amazon CloudWatch Logs

Reason:
Application logs can be stored in one central place and can be checked without opening every container.

### Monitoring

Current component:
prom-client performance metrics

AWS service:
Amazon CloudWatch Metrics

Reason:
Performance metrics can be stored and monitored continuously instead of losing them when the container restarts.

### CI/CD

Current component:
GitHub Actions

AWS service:
GitHub Actions with AWS deployment

Reason:
The deployment process can automatically update the AWS environment after all required checks are completed.

## 3. Migration Blockers

### Single VM Dependency

Problem:

All HorsePower services currently depend on one Ubuntu virtual machine. If the VM stops running, the whole application also becomes unavailable.

Solution:

Move the application containers and databases to AWS managed infrastructure.

Priority:

High

### Local Database Storage

Problem:

MySQL, MongoDB, and Redis currently depend on local Docker environment. The data will not automatically move when the application is deployed to AWS.

Solution:

Export the existing data and migrate it into selected AWS database services.

Priority:

High

### HTTP Connection

Problem:

The current local application uses HTTP. Public cloud application should protect user and authentication traffic.

Solution:

Configure HTTPS and TLS certificate for the AWS public endpoint.

Priority:

High

### Secret Management

Problem:

Environment variables are already used, but production credentials should be stored in more secure cloud service.

Solution:

Store production credentials in AWS Secrets Manager.

Priority:

High

### Monitoring Data Reset

Problem:

The current prom-client metrics are stored in application memory. The values can reset when Customer Service container is restarted.

Solution:

Send monitoring data to persistent cloud monitoring service.

Priority:

Medium

### Health Checks

Health checks are already implemented. HorsePower provides health endpoints that can be used later by cloud infrastructure to check whether the services are running properly.

### Service Configuration

Internal service URLs are already configured by using environment variables. This makes it easier to replace local Docker service addresses with AWS service addresses later.

## 4. Migration Plan

### Executive Summary

HorsePower currently runs as Docker-based car rental application on one Ubuntu virtual machine.

The migration will move application services, databases, logging, and monitoring components to AWS. This will reduce dependency on one local server and provide better environment for reliability and future scaling.

### Selected Cloud Provider

AWS is selected because it provides cloud services that match the current HorsePower architecture, including container hosting, databases, networking, secret management, logging, and monitoring.

### Migration Scope

The migration includes:

- Vehicle Service
- Customer Service
- Rental Service
- API Gateway
- MySQL
- MongoDB
- Redis
- GitHub Actions
- Winston logging
- Performance monitoring

### Phase 1 - Preparation

Activities:

Prepare AWS configuration, secrets, service configuration, networking, and security requirements.

Completion condition:

All secrets and service configurations are prepared for AWS, and all required health endpoints respond successfully.

### Phase 2 - Databases

Activities:

Create required AWS database services and migrate existing HorsePower data.

Completion condition:

HorsePower can successfully read and write vehicle, customer, and rental data by using the cloud database services.

### Phase 3 - Containers

Activities:

Deploy Vehicle Service, Customer Service, Rental Service, and API Gateway to AWS.

Completion condition:

Vehicle Service, Customer Service, Rental Service, and API Gateway are running in AWS, and all health checks return HTTP 200.

### Phase 4 - DNS and HTTPS

Activities:

Configure public application address and HTTPS certificate.

Completion condition:

The HorsePower public URL can be accessed successfully by using HTTPS.

### Phase 5 - Monitoring

Activities:

Connect the existing application logs and performance metrics to cloud monitoring environment.

Completion condition:

Application logs and performance metrics can be viewed from cloud monitoring environment.

### Phase 6 - Cutover

Activities:

Move application access from current environment to AWS and monitor the application after migration.

Completion condition:

All HorsePower routes are working from the cloud URL, and the application stays stable during verification period.

## 5. Risks and Mitigation

### Data Loss

There is a risk of losing data during database migration.

Mitigation:

Keep the original databases available until the AWS databases are tested successfully.

### Application Downtime

There is a risk that the application becomes unavailable during migration.

Mitigation:

Keep the current HorsePower environment running while the AWS environment is being tested.

### AWS Cost

There is a risk of unexpected cloud charges.

Mitigation:

Use small resources during testing and configure AWS billing alerts.

### Configuration Error

There is a risk that incorrect AWS configuration can cause the application to fail.

Mitigation:

Test each service separately before moving the complete application to AWS.

## 6. Success Criteria

The migration is successful when:

- All HorsePower API routes work through the AWS public URL.
- Vehicle, customer, and rental data can be accessed correctly.
- Authentication and RBAC still return the correct responses.
- All required health endpoints return HTTP 200.
- HTTPS is enabled.
- Application logs can be viewed from cloud logging.
- Performance monitoring data can be viewed from cloud monitoring environment.
- GitHub Actions can deploy the application successfully.
- The application stays stable after migration.

## 7. Rollback Procedure

If the AWS migration does not work correctly, HorsePower will continue using the current local Docker Compose environment.

The existing local databases will be kept during migration period. Application access can be moved back to the local environment while the AWS configuration is checked and corrected.