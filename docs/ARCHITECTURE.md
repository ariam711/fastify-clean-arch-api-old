# Architecture Documentation

This project follows **Clean Architecture** principles to ensure separation of concerns, maintainability, and testability.

## Layers

The codebase is organized into four main layers, from inner to outer:

### 1. Domain Layer (`src/domain`)
- **Responsibility**: Contains the core business logic and rules. Independent of frameworks, databases, or UI.
- **Components**:
  - **Entities**: Rich objects with state and behavior (e.g., `Task`, `Project`, `Label`).
  - **Value Objects**: Immutable objects defined by their attributes (e.g., `Slug`, `UniqueEntityId`).
  - **Repository Interfaces**: Abstractions for data persistence (e.g., `TaskRepository`).
  - **Errors**: Domain-specific error types.

### 2. Application Layer (`src/application`)
- **Responsibility**: Orchestrates domain objects to perform specific user tasks.
- **Components**:
  - **Use Cases**: Classes implementing the `UseCase<Input, Output>` interface. They contain application-specific business rules.
  - **DTOs**: Data Transfer Objects defining the input and output structures for Use Cases.

### 3. Infrastructure Layer (`src/infrastructure`)
- **Responsibility**: Implements interfaces defined in the Domain layer and provides technical capabilities.
- **Components**:
  - **Persistence**: MongoDB implementations of repositories (`MongoTaskRepository`).
  - **HTTP**: Fastify controllers, routes, and schemas.
  - **Config**: Environment variable validation and loading.
  - **Logger**: Structured logging configuration with sensitive data redaction.

### 4. Main Layer (`src/main.ts`)
- **Responsibility**: Composition Root. Wires everything together using Dependency Injection.

## Key Architectural Decisions

### Dependency Injection
We use **Awilix** for Dependency Injection.
- **Why**: Decouples components and makes testing easier by allowing mock injections.
- **Usage**: All major components (Repositories, Use Cases, Controllers) are registered in the DI container (`src/infrastructure/di/container.ts`).

### Repository Pattern
We use the **Repository Pattern** to abstract data access.
- **Why**: Decouples the domain from the specific database technology (MongoDB).
- **Implementation**:
  - `MongoBaseRepository`: A generic abstract class implementing common CRUD operations to adhere to **DRY**.
  - Specific repositories extend the base class and implement domain interfaces.

### Value Objects
We use **Value Objects** for concepts like IDs and Slugs.
- **Why**: Enforces validation rules (e.g., Slug format) and type safety throughout the system.

### Error Handling
We use a **Centralized Error Handler**.
- **Why**: Consistently maps Domain Errors (e.g., `NotFoundError`) to HTTP responses (404) without polluting business logic with HTTP codes.

## Development Workflow

- **Linting**: Biome is used for fast linting and formatting.
- **Testing**: Vitest is used for Unit and Integration tests.
- **Hooks**: Husky runs checks before commits to ensure quality.
