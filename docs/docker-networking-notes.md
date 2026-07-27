# HorsePower Docker Networking Notes

The HorsePower Car Rental application uses a Docker bridge network named
`horsepower-network`.

Docker Compose creates this network automatically when the application starts.

## Connected Containers

The following containers are connected to the HorsePower network:

- API Gateway
- Vehicle Service
- Customer Service
- Rental Service
- MySQL
- MongoDB
- Redis

## API Gateway

The API Gateway is the single entry point for the HorsePower backend.

It is exposed through:

```text
http://localhost:8000
```

The gateway receives client requests and forwards them to the correct internal
microservice.

The gateway routes are:

- `/api/vehicles` forwards requests to `vehicle-service:3000`
- `/api/customers` forwards requests to `customer-service:3000`
- `/api/rentals` forwards requests to `rental-service:3000`

## Docker Service Communication

Containers communicate using Docker Compose service names.

For example, the API Gateway connects to Vehicle Service using:

```text
http://vehicle-service:3000
```

It connects to Customer Service using:

```text
http://customer-service:3000
```

It connects to Rental Service using:

```text
http://rental-service:3000
```

The services do not use `localhost` to communicate with one another because
each container has its own network environment.

Docker provides internal DNS resolution, which allows each container to locate
another container by its Docker Compose service name.

## External Ports

The API Gateway is available to users through port 8000.

The internal microservices may also expose development ports, but normal client
requests should be sent through the API Gateway.

The frontend development server is separate from Docker and is currently
available through:

```text
http://localhost:8081/html/index.html
```

## Useful Commands

Start all containers:

```bash
docker compose up -d
```

Check the container status:

```bash
docker compose ps
```

List Docker networks:

```bash
docker network ls
```

Inspect the HorsePower network:

```bash
docker network inspect horsepower-car-rental_horsepower-network
```

View container logs:

```bash
docker compose logs
```

Stop all containers:

```bash
docker compose down
```