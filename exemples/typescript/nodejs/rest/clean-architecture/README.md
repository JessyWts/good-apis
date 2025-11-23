# Node.js REST API - Clean Architecture Example

A production-ready REST API implementation showcasing Clean Architecture principles with TypeScript, Express.js, and PostgreSQL.

## 🎯 What You'll Learn

- **Clean Architecture**: Clear separation between Domain, Application, Infrastructure, and Presentation layers
- **SOLID Principles**: Dependency Inversion, Single Responsibility, Interface Segregation
- **Design Patterns**: Repository, Factory, DTO patterns
- **Best Practices**: Error handling, logging, validation, security
- **Testing**: Unit tests with mocks, integration tests with database
- **Production-Ready**: Docker support, graceful shutdown, health checks

## 📊 Architecture Overview

```
src/
├── domain/               # Business entities and interfaces
│   ├── entities/         # Core business objects (User)
│   └── repositories/     # Repository interfaces (IUserRepository)
│
├── application/          # Use cases and business logic
│   ├── use-cases/        # Business operations (CreateUser, GetUser, etc.)
│   └── dto/              # Data Transfer Objects
│
├── infrastructure/       # External concerns and implementations
│   ├── database/         # Database connection and repositories
│   ├── http/             # Middlewares and validators
│   └── config/           # Configuration files
│
├── presentation/         # HTTP layer
│   ├── controllers/      # HTTP request handlers
│   ├── routes/           # Route definitions
│   └── factories/        # Dependency injection factories
│
└── shared/               # Shared utilities
    ├── errors/           # Custom error classes
    └── utils/            # Logger, async handler
```

## 🚀 Quick Start

### Prerequisites

- Node.js >= 18.0.0
- npm >= 9.0.0
- PostgreSQL >= 14 (or use Docker)

### Installation

1. **Clone the repository**
```bash
cd examples/nodejs/rest/clean-architecture
```

2. **Install dependencies**
```bash
npm install
```

3. **Setup environment variables**
```bash
cp .env.example .env
# Edit .env with your database credentials
```

4. **Start PostgreSQL** (if using shared database)
```bash
# From project root
docker-compose -f shared/docker-compose-databases.yml up -d postgres
```

5. **Run the application**
```bash
# Development mode with hot-reload
npm run dev

# Production build
npm run build
npm start
```

The API will be available at `http://localhost:3000`

## 🐳 Docker Setup

Run the complete stack (API + PostgreSQL) with Docker Compose:

```bash
docker-compose up -d
```

The API will be available at `http://localhost:3001`

## 📡 API Endpoints

### Create User
```http
POST /api/users
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response: 201 Created**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "createdAt": "2025-11-23T18:00:00.000Z",
    "updatedAt": "2025-11-23T18:00:00.000Z"
  },
  "message": "User created successfully"
}
```

### Get All Users
```http
GET /api/users?limit=20&offset=0
```

**Response: 200 OK**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "createdAt": "2025-11-23T18:00:00.000Z",
      "updatedAt": "2025-11-23T18:00:00.000Z"
    }
  ],
  "pagination": {
    "total": 1,
    "limit": 20,
    "offset": 0,
    "hasMore": false
  }
}
```

### Get User by ID
```http
GET /api/users/:id
```

### Update User
```http
PUT /api/users/:id
Content-Type: application/json

{
  "name": "John Updated",
  "email": "john.new@example.com"
}
```

### Delete User
```http
DELETE /api/users/:id
```

### Health Check
```http
GET /api/health
```

## 🧪 Testing

### Run All Tests
```bash
npm test
```

### Run Unit Tests Only
```bash
npm test -- --testPathPattern=unit
```

### Run Integration Tests Only
```bash
npm test:integration
```

### Watch Mode
```bash
npm run test:watch
```

### Coverage Report
```bash
npm test -- --coverage
```

Target coverage: >70% (branches, functions, lines, statements)

## 🛠️ Development Scripts

```bash
npm run dev          # Start with hot-reload
npm run build        # Compile TypeScript
npm start            # Run production build
npm run lint         # Check code quality
npm run lint:fix     # Fix linting issues
npm run format       # Format code with Prettier
npm run typecheck    # Type check without emit
```

## 🔒 Security Features

- **Helmet**: Security headers (CSP, X-Frame-Options, etc.)
- **Rate Limiting**: 100 requests per 15 minutes per IP
- **CORS**: Configurable origin whitelist
- **Input Validation**: express-validator on all routes
- **Password Hashing**: bcrypt with 10 salt rounds
- **Error Sanitization**: No stack traces in production

## 📝 Code Quality

- **TypeScript**: Strict mode enabled
- **ESLint**: TypeScript-aware linting
- **Prettier**: Consistent code formatting
- **Jest**: Unit and integration testing
- **Coverage**: Enforced >70% threshold

## 🏗️ Clean Architecture Layers

### Domain Layer
- **Entities**: Pure business objects with validation logic
- **Repository Interfaces**: Contracts for data persistence
- **No dependencies** on other layers

### Application Layer
- **Use Cases**: Business operations (CreateUser, GetUser, etc.)
- **DTOs**: Data transfer between layers
- **Depends only** on Domain layer

### Infrastructure Layer
- **Repository Implementations**: PostgreSQL implementations
- **Database Connection**: Connection pool management
- **Middlewares**: Error handling, validation, rate limiting
- **Depends on** Domain and Application layers

### Presentation Layer
- **Controllers**: HTTP request/response handling
- **Routes**: Endpoint definitions
- **Factories**: Dependency injection
- **Depends on** all other layers

## 🔄 Request Flow

```
HTTP Request
    ↓
Routes (presentation/routes)
    ↓
Validators (infrastructure/http/validators)
    ↓
Controller (presentation/controllers)
    ↓
Use Case (application/use-cases)
    ↓
Repository Interface (domain/repositories)
    ↓
Repository Implementation (infrastructure/database)
    ↓
PostgreSQL Database
```

## 📊 Database Schema

```sql
CREATE TABLE users (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_created_at ON users(created_at);
```

## 🎓 Key Concepts Demonstrated

### Dependency Inversion
- Use Cases depend on Repository **interfaces** (domain layer)
- Repository **implementations** are in infrastructure layer
- Dependencies flow inward toward domain

### Repository Pattern
- Abstracts data access behind interfaces
- Easy to mock for testing
- Easy to swap implementations (PostgreSQL → MySQL → MongoDB)

### Factory Pattern
- `UserFactory` creates and wires all dependencies
- Single place to manage dependency graph
- Makes testing easier

### DTO Pattern
- Separate data structures for API requests/responses
- Validation at boundaries
- Prevents exposing domain entities directly

## 🐛 Troubleshooting

### Database Connection Error
```bash
# Verify PostgreSQL is running
docker ps

# Check connection details in .env
cat .env

# Test connection manually
psql -h localhost -p 5432 -U api_user -d good_apis
```

### Port Already in Use
```bash
# Change PORT in .env
PORT=3001

# Or kill process using port 3000
lsof -ti:3000 | xargs kill -9
```

### Tests Failing
```bash
# Ensure test database exists
createdb good_apis_test

# Run tests with verbose output
npm test -- --verbose
```

## 📚 References

- [Clean Architecture by Robert C. Martin](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)
- [SOLID Principles](https://en.wikipedia.org/wiki/SOLID)
- [Express.js Best Practices](https://expressjs.com/en/advanced/best-practice-performance.html)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)

## 🤝 Contributing

See [CONTRIBUTING.md](../../CONTRIBUTING.md) in the project root.

## 📄 License

MIT License - see [LICENSE](../../LICENSE) file for details.

---

**Part of the [Good_APIs](../../README.md) project** - A comprehensive collection of API best practices across multiple languages and architectures.