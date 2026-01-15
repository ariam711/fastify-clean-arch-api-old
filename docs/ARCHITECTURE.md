# Architecture Documentation

This project follows **Clean Architecture** principles to ensure separation of concerns, maintainability, and testability. The system is designed to be independent of frameworks, databases, and external agencies.

## 1. System Overview

The application is structured into concentric layers, adhering to the **Dependency Rule**: source code dependencies can only point inwards. Nothing in an inner circle can know anything at all about something in an outer circle.

```mermaid
graph TD
    subgraph Infrastructure [Infrastructure Layer]
        API[Fastify API]
        DB[(MongoDB)]
        DI[DI Container]
    end

    subgraph Application [Application Layer]
        UC[Use Cases]
        DTO[DTOs]
    end

    subgraph Domain [Domain Layer]
        Entity[Entities]
        RepoInt[Repository Interfaces]
        VO[Value Objects]
    end

    API --> UC
    UC --> RepoInt
    UC --> Entity
    RepoInt -.->|Implemented by| DB
    API -.->|Configures| DI
```

## 2. Layers Breakdown

The codebase is organized into four main layers, from inner to outer:

### 2.1. Domain Layer (`src/domain`)
The heart of the software. It contains the enterprise business rules and is completely isolated from external technologies.

- **Responsibility**: Define the core logic, rules, and constraints of the business.
- **Key Components**:
  - **Entities**: Rich objects with identity, state, and behavior (e.g., [`Task`](file:///src/domain/entities/task.ts), [`Project`](file:///src/domain/entities/project.ts)). They ensure their own validity.
  - **Value Objects**: Immutable objects defined by their attributes rather than identity (e.g., [`UniqueEntityId`](file:///src/domain/value-objects/unique-entity-id.ts)).
  - **Repository Interfaces**: Abstract definitions of how to access data, strictly typed to return Domain Entities (e.g., [`TaskRepository`](file:///src/domain/repositories/task-repository.ts)).
  - **Errors**: Domain-specific error types (e.g., [`NotFoundError`](file:///src/domain/errors/not-found-error.ts)).

### 2.2. Application Layer (`src/application`)
The "orchestrator" layer. It controls the flow of data to and from the domain entities and directs those entities to use their Critical Business Rules to achieve the goals of the use case.

- **Responsibility**: Implement application-specific business rules and use cases.
- **Key Components**:
  - **Use Cases**: Classes implementing the `UseCase<Input, Output>` interface. Each class represents a single action a user can perform (e.g., [`CreateTaskUseCase`](file:///src/application/use-cases/task/create-task.ts)).
  - **DTOs (Data Transfer Objects)**: Simple objects used to transfer data between layers (e.g., [`CreateTaskDTO`](file:///src/application/dtos/task-dtos.ts)). They decouple the inner layers from the outer API structure.

### 2.3. Infrastructure Layer (`src/infrastructure`)
The outermost layer. It contains frameworks and tools such as the database, the web framework, and external services.

- **Responsibility**: Provide technical capabilities and implement interfaces defined in the inner layers.
- **Key Components**:
  - **Persistence**: MongoDB implementations of repositories (e.g., [`MongoTaskRepository`](file:///src/infrastructure/persistence/mongodb/repositories/mongo-task-repository.ts)).
  - **HTTP**: Fastify controllers and routes (e.g., [`TaskController`](file:///src/infrastructure/http/controllers/task-controller.ts)).
  - **Configuration**: Environment variable management.
  - **Logging**: Structured logging.

### 2.4. Main Layer (`src/main.ts`)
The **Composition Root**. It is the entry point of the application.

- **Responsibility**: Wire up the dependency injection container and start the server.

---

## 3. Communication & Integration

This section describes how the layers interact to handle a request.

### 3.1. Request Lifecycle (Sequence Diagram)

The following diagram illustrates the flow of a **Create Task** request:

```mermaid
sequenceDiagram
    participant Client
    participant Controller as TaskController (Infra)
    participant UseCase as CreateTaskUseCase (App)
    participant Repo as TaskRepository (Domain/Infra)
    participant DB as MongoDB

    Client->>Controller: POST /tasks (JSON)
    Note over Controller: 1. Validate JSON Schema<br/>2. Map Body to DTO
    Controller->>UseCase: execute(CreateTaskDTO)
    
    activate UseCase
    Note over UseCase: 3. Application Logic<br/>(e.g. Check Project exists)
    
    UseCase->>Repo: findById(projectId)
    Repo-->>UseCase: Project Entity
    
    Note over UseCase: 4. Create Domain Entity
    UseCase->>UseCase: Task.create(props)
    
    UseCase->>Repo: create(Task Entity)
    activate Repo
    Note over Repo: 5. Map Entity to DB Document
    Repo->>DB: insertOne(doc)
    DB-->>Repo: success
    Repo-->>UseCase: void
    deactivate Repo

    Note over UseCase: 6. Return Output DTO
    UseCase-->>Controller: TaskOutputDTO
    deactivate UseCase

    Note over Controller: 7. Format HTTP Response
    Controller-->>Client: 201 Created (JSON)
```

### 3.2. Data Flow Description

1.  **Request Reception**: The **Controller** receives the HTTP request. Fastify validates the payload against a schema.
2.  **Delegation**: The Controller extracts data from the request and calls the appropriate **Use Case**, passing a **DTO**.
3.  **Orchestration**: The Use Case:
    *   Validates business rules (e.g., "Does the project exist?").
    *   Interacts with **Repositories** to fetch necessary data.
    *   Creates or modifies **Domain Entities**.
4.  **Persistence**: The Use Case passes the Domain Entity to a Repository for saving.
5.  **Mapping**: The Repository implementation (Infrastructure) maps the Domain Entity to a Database Document and persists it.
6.  **Response**: The Use Case returns a Result DTO to the Controller, which sends the HTTP response.

---

## 4. Detailed Workflows

### 4.1. Workflow: Creating a Task
**Goal**: A user wants to add a new task to a project.

1.  **Input**: `POST /tasks` with body `{ title: "Buy Milk", projectId: "123" }`.
2.  **Controller**: [`TaskController.create`](file:///src/infrastructure/http/controllers/task-controller.ts) is invoked.
3.  **Application**: [`CreateTaskUseCase.execute`](file:///src/application/use-cases/task/create-task.ts) is called.
    *   **Check**: Calls `ProjectRepository.findById("123")`. If `null`, throws `NotFoundError`.
    *   **Entity Creation**: Calls `Task.create(...)`. The `Task` entity validates that the title is not empty.
4.  **Persistence**: Calls `TaskRepository.create(task)`. The generic [`MongoBaseRepository`](file:///src/infrastructure/persistence/mongodb/base-repository.ts) handles the DB insertion.
5.  **Output**: Returns the created task details (including the generated ID and timestamp).

### 4.2. Workflow: Listing Tasks
**Goal**: View all tasks, optionally filtered.

1.  **Input**: `GET /tasks?limit=10&page=1`.
2.  **Controller**: Extracts query parameters.
3.  **Application**: [`ListTasksUseCase`](file:///src/application/use-cases/task/list-tasks.ts) is called.
4.  **Persistence**: Calls `TaskRepository.findAll({ limit: 10, offset: 0 })`.
5.  **Mapping**: The repository fetches raw MongoDB documents and maps them *back* to Domain Entities using `TaskMapper`.
6.  **Output**: The Use Case returns a list of DTOs.

---

## 5. Key Architectural Patterns

### 5.1. Dependency Injection (DI)
We use **Awilix** to manage dependencies.
- **Concept**: Instead of classes creating their own dependencies (e.g., `new MongoTaskRepository()`), they receive them in their constructor.
- **Benefit**: This allows us to easily swap the real database for a "Mock" repository during testing.
- **Code**: See [`src/infrastructure/di/container.ts`](file:///src/infrastructure/di/container.ts).

### 5.2. Repository Pattern
- **Concept**: An abstraction layer between the domain and the data mapping layer.
- **Benefit**: The Domain doesn't know *how* data is saved (MongoDB, SQL, File), only *that* it is saved.

### 5.3. Error Handling
- **Pattern**: **Centralized Error Handling**.
- **Flow**:
    1.  Domain/Application throws a typed error (e.g., `NotFoundError`).
    2.  The Controller does *not* catch it manually.
    3.  Fastify's `setErrorHandler` catches it.
    4.  The handler maps the error type to an HTTP Status Code (e.g., `NotFoundError` -> 404).

---

## 6. Glossary

| Term | Definition |
|------|------------|
| **Entity** | A business object that has a unique ID and changes over time (e.g., a specific Task). |
| **Value Object** | An object defined by its properties, not an ID. If you change a property, it's a new object (e.g., a coordinate, an email address). |
| **DTO** | **Data Transfer Object**. A simple object with no logic, used only to move data between processes or layers. |
| **Use Case** | A specific action a user can perform in the system. It encapsulates a single business feature. |
| **Repository** | A class that handles fetching and saving entities. It acts like an in-memory collection of objects. |
| **Dependency Injection** | A technique where an object receives other objects that it depends on, rather than creating them itself. |
| **Mapper** | A utility that converts data from one format to another (e.g., Database Document <-> Domain Entity). |
