# Implementation Guide: Adding New Functionality

This guide provides a step-by-step walkthrough for implementing new features in the **Fastify Clean Architecture** project. It is designed to help you navigate the layers of the application and ensure consistency with established patterns.

## 1. Overview

The goal of adding new functionality is to extend the system's capabilities while maintaining the **Clean Architecture** boundaries. This ensures that the core business logic remains independent of external frameworks and databases.

### Component Relationships

```mermaid
graph LR
    Request(HTTP Request) --> Controller(Controller)
    Controller --> DTO(DTO)
    Controller --> UseCase(Use Case)
    UseCase --> Entity(Domain Entity)
    UseCase --> Repository(Repository Interface)
    Repository -.->|Implemented by| MongoRepo(Mongo Repository)
    MongoRepo --> DB[(MongoDB)]
```

### The Flow
1.  **Domain**: Define *what* the business concept is (Entity) and *how* to save it (Repository Interface).
2.  **Application**: Define *what* the user wants to do (Use Case).
3.  **Infrastructure**: Implement *how* to save it (Mongo Repository) and *how* to expose it (Controller).

---

## 2. Implementation Guide

We recommend implementing features from the **inside out** (Domain -> Application -> Infrastructure).

### 2.1. Step 1: Domain Layer (Business Logic)
**Location**: `src/domain`

1.  **Define the Entity**:
    *   Create a class in `src/domain/entities/` extending `Entity<Props>`.
    *   Add validation logic in the `create` factory method.
    *   **Example**: `src/domain/entities/comment.ts`
    ```typescript
    export class Comment extends Entity<CommentProps> {
      static create(props: CommentProps, id?: UniqueEntityId): Comment {
        // Validation logic here
        return new Comment(props, id);
      }
    }
    ```

2.  **Define the Repository Interface**:
    *   Create an interface in `src/domain/repositories/` defining methods to access data.
    *   Use Domain Entities in method signatures, NOT database documents.
    *   **Example**: `src/domain/repositories/comment-repository.ts`
    ```typescript
    export interface CommentRepository {
      create(comment: Comment): Promise<void>;
      findById(id: string): Promise<Comment | null>;
    }
    ```

### 2.2. Step 2: Application Layer (Use Cases)
**Location**: `src/application`

1.  **Define DTOs**:
    *   Create simple interfaces for Input and Output in `src/application/dtos/`.
    *   **Example**: `src/application/dtos/comment-dtos.ts`

2.  **Create the Use Case**:
    *   Implement `UseCase<Input, Output>` in `src/application/use-cases/`.
    *   Inject the Repository Interface via constructor.
    *   Implement business rules in `execute()`.
    *   **Example**: `src/application/use-cases/comment/create-comment.ts`

### 2.3. Step 3: Data Access Layer (Infrastructure)
**Location**: `src/infrastructure/persistence`

1.  **Define MongoDB Document**:
    *   Create the type definition in `src/infrastructure/persistence/mongodb/types.ts`.
    
2.  **Create the Mapper**:
    *   Create a mapper in `src/infrastructure/persistence/mappers/` to convert between Domain Entity and MongoDB Document.
    *   **Example**: `src/infrastructure/persistence/mappers/comment-mapper.ts`

3.  **Implement the Repository**:
    *   Create a class in `src/infrastructure/persistence/mongodb/repositories/` extending `MongoBaseRepository`.
    *   Implement the interface defined in Step 1.
    *   **Example**: `src/infrastructure/persistence/mongodb/repositories/mongo-comment-repository.ts`

### 2.4. Step 4: Presentation Layer (API)
**Location**: `src/infrastructure/http`

1.  **Create the Controller**:
    *   Create a class in `src/infrastructure/http/controllers/`.
    *   Inject the Use Case.
    *   Define methods to handle `FastifyRequest` and `FastifyReply`.
    *   **Example**: `src/infrastructure/http/controllers/comment-controller.ts`

2.  **Register Dependencies**:
    *   Add the Repository, Use Case, and Controller to the DI Container in `src/infrastructure/di/container.ts`.

3.  **Define Routes**:
    *   Create a route file in `src/infrastructure/http/routes/`.
    *   Define JSON Schemas for validation (using TypeBox or Fluent Schema).
    *   Bind the route to the controller method.
    *   **Example**: `src/infrastructure/http/routes/comment-routes.ts`

---

## 3. Testing Framework

We use **Vitest** for testing.

### 3.1. Unit Tests
*   **Location**: `tests/unit/`
*   **Focus**: Test individual classes in isolation.
*   **Strategy**: Mock all dependencies.
*   **Example**: Testing a Use Case
    ```typescript
    // tests/unit/use-cases/create-comment.spec.ts
    const mockRepo = { create: vi.fn() };
    const useCase = new CreateCommentUseCase(mockRepo);
    await useCase.execute(dto);
    expect(mockRepo.create).toHaveBeenCalled();
    ```

### 3.2. Integration Tests
*   **Location**: `tests/integration/`
*   **Focus**: Test the full HTTP flow (Route -> Controller -> UseCase -> Repository -> DB).
*   **Strategy**: Use `mongodb-memory-server` and `supertest` (or `app.inject()`).

---

## 4. Documentation Standards

1.  **Code Comments**:
    *   Use JSDoc `/** ... */` for public methods and classes.
    *   Explain *why*, not just *what*.
2.  **API Documentation**:
    *   We use Swagger/OpenAPI.
    *   Ensure every route has a defined Schema (Body, Params, Response). This automatically generates the Swagger docs.
3.  **Changelog**:
    *   If you make significant changes, update `CHANGELOG.md` following Semantic Versioning.

---

## 5. Junior Developer Considerations

### Glossary
*   **DI (Dependency Injection)**: Passing dependencies (like repositories) into a class rather than creating them inside.
*   **DTO (Data Transfer Object)**: A simple object used to pass data between layers (e.g., Controller -> Use Case).
*   **Mapper**: A helper that converts data from one format (Database) to another (Domain).

### Common Pitfalls
*   ❌ **Don't** use MongoDB types (e.g., `ObjectId`) in the Domain Layer. Use `string` or `UniqueEntityId`.
*   ❌ **Don't** put business logic in Controllers. Controllers should only handle HTTP concerns (parsing request, sending response).
*   ❌ **Don't** skip tests. Every new Use Case needs a Unit Test.

### Code Review Checklist
- [ ] Logic is in the Use Case, not the Controller.
- [ ] Domain entities are isolated from infrastructure.
- [ ] Dependencies are injected via the constructor.
- [ ] Tests pass (`npm run test`).
- [ ] Linter passes (`npm run lint`).
