# Clean Architecture Fastify API

A robust REST API built with Fastify v5+, TypeScript, and Clean Architecture principles.

## Features

- **Clean Architecture**: Strict separation of concerns (Domain, Application, Infrastructure).
- **Entities**: Projects, Labels, Tasks (with Many-to-Many relationships).
- **Validation**: Full input validation using TypeBox and AJV.
- **Persistence**: MongoDB (with In-Memory fallback for Dev/Test).
- **Documentation**: Auto-generated OpenAPI (Swagger) docs.
- **Testing**: Unit and Integration tests with Vitest.

## Prerequisites

- Node.js >= 24
- pnpm

## Installation

```bash
pnpm install
```

## Running the App

### Development
Runs with `tsx` and In-Memory MongoDB (no external DB required).
```bash
pnpm dev
```

### Production
Builds to JS and runs with `node`. Requires `MONGO_URI`.
```bash
pnpm build
export MONGO_URI="mongodb://localhost:27017/my-db"
pnpm start
```

## Testing

Run unit and integration tests:
```bash
pnpm test
```

## API Documentation

Start the server and visit:
http://localhost:3000/docs

## Architecture Overview

- **Domain**: Pure TypeScript entities and repository interfaces. No external deps.
- **Application**: Use Cases (Interactors) implementing business logic. Depends only on Domain.
- **Infrastructure**:
  - **HTTP**: Fastify adapters, Routes, Controllers.
  - **Persistence**: MongoDB implementation of repositories.

## Switching Persistence

The architecture supports swapping databases by implementing the Repository interfaces in `src/domain/repositories` and wiring them in `src/main.ts`.
Currently, a MongoDB adapter is provided. To add PostgreSQL:
1. Create `PostgresProjectRepository`, etc.
2. Update `main.ts` or `PersistenceFactory` to initialize Postgres repos based on env.

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| PORT | Server Port | 3000 |
| MONGO_URI | MongoDB Connection String | (In-Memory if unset in non-prod) |
| NODE_ENV | Environment (development/production/test) | development |
