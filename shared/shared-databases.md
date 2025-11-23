# Shared Databases Configuration

This directory contains database initialization scripts and Docker Compose configuration for all API examples in the Good_APIs project.

## Overview

The shared databases setup provides:
- **MySQL 8.0** - Relational database for REST/GraphQL examples
- **PostgreSQL 16** - Advanced relational database with JSON support
- **MongoDB 7.0** - Document-oriented NoSQL database
- **Redis 7** - In-memory cache for performance optimization
- **Web Interfaces** - phpMyAdmin, pgAdmin, and Mongo Express for easy management

## Quick Start

### Start All Databases

```bash
# From the project root directory
docker-compose -f shared/docker-compose-databases.yml up -d
```

### Start Specific Database

```bash
# MySQL only
docker-compose -f shared/docker-compose-databases.yml up -d mysql

# PostgreSQL only
docker-compose -f shared/docker-compose-databases.yml up -d postgres

# MongoDB only
docker-compose -f shared/docker-compose-databases.yml up -d mongodb
```

### Stop All Databases

```bash
docker-compose -f shared/docker-compose-databases.yml down
```

### Stop and Remove All Data

```bash
docker-compose -f shared/docker-compose-databases.yml down -v
```

## Database Connection Details

### MySQL

- **Host**: `localhost`
- **Port**: `3306`
- **Database**: `good_apis`
- **User**: `api_user`
- **Password**: `api_password`
- **Root Password**: `rootpassword`

**Connection String**:
```
mysql://api_user:api_password@localhost:3306/good_apis
```

**Web Interface** (phpMyAdmin):
- URL: http://localhost:8080
- Username: `root`
- Password: `rootpassword`

### PostgreSQL

- **Host**: `localhost`
- **Port**: `5432`
- **Database**: `good_apis`
- **User**: `api_user`
- **Password**: `api_password`

**Connection String**:
```
postgresql://api_user:api_password@localhost:5432/good_apis
```

**Web Interface** (pgAdmin):
- URL: http://localhost:8081
- Email: `admin@goodapis.local`
- Password: `admin`

### MongoDB

- **Host**: `localhost`
- **Port**: `27017`
- **Database**: `good_apis`
- **Root Username**: `root`
- **Root Password**: `rootpassword`

**Connection String**:
```
mongodb://root:rootpassword@localhost:27017/good_apis?authSource=admin
```

**Web Interface** (Mongo Express):
- URL: http://localhost:8082
- Username: `admin`
- Password: `admin`

### Redis

- **Host**: `localhost`
- **Port**: `6379`
- **Password**: `redis_password`

**Connection String**:
```
redis://:redis_password@localhost:6379
```

## Database Schema

### Users Table/Collection

All databases contain a `users` table/collection with the following schema:

| Field | Type | Description |
|-------|------|-------------|
| `id` | BIGINT/BIGSERIAL/ObjectId | Primary key, auto-increment |
| `name` | VARCHAR(255)/String | User's full name |
| `email` | VARCHAR(255)/String | User's email (unique) |
| `password` | VARCHAR(255)/String | Hashed password (bcrypt/argon2) |
| `created_at` / `createdAt` | TIMESTAMP/Date | Creation timestamp |
| `updated_at` / `updatedAt` | TIMESTAMP/Date | Last update timestamp |

### Sample Data

Two test users are pre-inserted:
- **John Doe** - `john.doe@example.com`
- **Jane Smith** - `jane.smith@example.com`

Password for both: `password123` (hashed)

## Directory Structure

```
shared/
├── docker-compose-databases.yml  # Main Docker Compose file
├── databases/
│   ├── mysql/
│   │   └── init.sql             # MySQL initialization script
│   ├── postgres/
│   │   └── init.sql             # PostgreSQL initialization script
│   └── mongodb/
│       └── init.js              # MongoDB initialization script
└── README.md                     # This file
```

## Customization

### Changing Default Credentials

Edit `docker-compose-databases.yml` and update the environment variables:

```yaml
environment:
  MYSQL_ROOT_PASSWORD: your_root_password
  MYSQL_PASSWORD: your_api_password
```

### Adding More Tables/Collections

1. Edit the initialization scripts in `databases/*/init.*`
2. Restart the containers:
```bash
docker-compose -f shared/docker-compose-databases.yml down -v
docker-compose -f shared/docker-compose-databases.yml up -d
```

## Health Checks

All databases include health checks. Check status:

```bash
docker-compose -f shared/docker-compose-databases.yml ps
```

Healthy services will show `healthy` in the status column.

## Troubleshooting

### Connection Refused

If you get "connection refused" errors:
1. Wait for health checks to pass (30 seconds for MySQL)
2. Check logs: `docker-compose -f shared/docker-compose-databases.yml logs [service]`
3. Ensure ports are not already in use

### Reset Database

To completely reset a database:
```bash
# Stop and remove volumes
docker-compose -f shared/docker-compose-databases.yml down -v

# Start fresh
docker-compose -f shared/docker-compose-databases.yml up -d
```

### View Logs

```bash
# All services
docker-compose -f shared/docker-compose-databases.yml logs -f

# Specific service
docker-compose -f shared/docker-compose-databases.yml logs -f mysql
```

## Network

All databases are connected via the `good_apis_network` bridge network, allowing:
- Inter-service communication
- Isolation from other Docker networks
- Easy integration with API examples

## Volumes

Data is persisted in named Docker volumes:
- `mysql_data` - MySQL data
- `postgres_data` - PostgreSQL data
- `mongodb_data` - MongoDB data
- `redis_data` - Redis data
- `pgadmin_data` - pgAdmin configuration

These volumes persist even when containers are stopped.

## Best Practices

1. **Development**: Use these databases for local development and testing
2. **Production**: Never use default credentials in production
3. **Security**: Change all passwords before deploying
4. **Backups**: Regularly backup data volumes for important projects
5. **Resource Limits**: Add resource limits in production environments

## References

- [MySQL Docker Documentation](https://hub.docker.com/_/mysql)
- [PostgreSQL Docker Documentation](https://hub.docker.com/_/postgres)
- [MongoDB Docker Documentation](https://hub.docker.com/_/mongo)
- [Redis Docker Documentation](https://hub.docker.com/_/redis)
