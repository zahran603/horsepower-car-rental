# HorsePower Docker Networking Notes

The HorsePower Car Rental services communicate through the Docker bridge network named `horsepower-network`.

The following services are connected to this network:

- Vehicle Service
- Customer Service
- Rental Service
- MySQL
- MongoDB
- Redis

Docker Compose creates the network automatically when the application starts.

Useful commands:

```bash
docker compose up -d
docker compose ps
docker network ls
docker network inspect horsepower-car-rental_horsepower-network