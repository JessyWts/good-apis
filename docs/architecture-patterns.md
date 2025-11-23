# Architecture Patterns

This guide aims to provide an overview of architectural patterns crucial for building robust, scalable, maintainable APIs. Each pattern is described with its core principles, benefits, and when to use it, with links to examples in the repository.

## Clean Architecture

### Principles

- Separation of concerns across layers: Entities, Use Cases, Interface Adapters, Frameworks
- Dependency inversion: Core business logic does not depend on infrastructure
- Interchangeability and testability

### Benefits

- Highly maintainable and scalable
- Easy to test business logic
- Infrastructure can change with minimal refactoring

### When to Use

- Domain-driven projects
- Rapidly changing infrastructure or integrations
- Long-term maintainability required

### Example

- [Node.js REST Clean Architecture](../examples/nodejs/rest/clean-architecture/README.md)

---

## Hexagonal (Ports & Adapters)

### Principles

- Isolates domain core from external systems using interfaces (ports)
- Adapters implement ports for communicating with outside world (API, DB, queues)
- Enables swapping infrastructure without impacting core

### Benefits

- High flexibility and interoperability
- Facilitates robust testing by mocking ports/adapters
- Clear boundary between business logic and frameworks

### When to Use

- Applications integrating multiple external systems
- Codebase requiring frequent infrastructure changes
- Refactoring legacy monoliths

### Example

- [Go GraphQL Hexagonal](../examples/go/graphql/hexagonal/README.md)

---

## Microservices

### Principles

- Decompose system into independently deployable services
- Each service implements a bounded context, communicates over API (HTTP, gRPC)
- Enables scaling and exit strategies by domain

### Benefits

- Scalability (horizontal and by business domain)
- Isolated deployments (faster development cycles)
- Polyglot programming (different stacks per service)

### When to Use

- Large, complex systems with clear domain boundaries
- Teams working concurrently
- Need for extreme scalability and resilience

### Example

- [Go gRPC Microservices](../examples/go/grpc/microservice/README.md)

---

## Layered Architecture

### Principles

- Organizes codebase in layers (Presentation, Business Logic, Persistence)
- Each layer only communicates with adjacent layers

### Benefits

- Simple, easy to understand
- Good for small or non-complex applications

### When to Use

- Prototypes, MVPs
- Simple APIs with minimal logic

### Example

- [Node.js REST Layered](../examples/nodejs/rest/layered/README.md)

---

## Domain-Driven Design (DDD)

### Principles

- Model business domain with Ubiquitous Language
- Use aggregates, entities, value objects, repositories
- Explicit separation of bounded contexts

### Benefits

- Tackles complex business rules
- Evolves with domain logic
- Facilitates refactoring and growth

### When to Use

- Complex domains with evolving requirements
- Large teams with shared vocabulary

### Example

- [Rust REST DDD](../examples/rust/rest/ddd/README.md)

---

## Choosing a Pattern

- For new systems, start with Clean or Layered.
- For scalable enterprise, move toward Hexagonal or Microservices.
- For business-critical domains, consider DDD.

_See real implementations in the `examples/` directory for each pattern and stack._
