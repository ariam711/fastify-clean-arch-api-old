# Clean Architecture Fastify API

A robust REST API built with Fastify v5+, TypeScript, and Clean Architecture principles.

## Features

- **Clean Architecture**: Strict separation of concerns (Domain, Application, Infrastructure).
- **Entities & Value Objects**: Rich Domain Models with Value Objects (UniqueEntityId, Slug).
- **Dependency Injection**: Automated DI using `awilix`.
- **Validation**: Full input validation using TypeBox and AJV.
- **Persistence**: MongoDB with Data Mappers and Repository pattern.
- **Logging**: Structured logging with `pino`.
- **Configuration**: Centralized type-safe config with `envalid`.
- **Documentation**: Auto-generated OpenAPI (Swagger) docs.
- **Testing**: Unit and Integration tests with Vitest.

## Contributing

Please read [CONTRIBUTING.md](./CONTRIBUTING.md) for details on our code of conduct, and the process for submitting pull requests.

## Prerequisites

- Node.js >= 24
- pnpm >= 9
- MongoDB (running locally or remote)

## Installation

```bash
pnpm install
```

## Configuration

The application uses `dotenv` to load environment variables from a `.env` file in the root directory.
`envalid` is used to validate these variables, ensuring the app fails fast if configuration is incorrect.

### Setup

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Update the values in `.env` as needed.

### Development
```bash
pnpm dev
```

### Production
Builds to JS and runs with `node`.
```bash
pnpm build
# Ensure env vars are set (via .env or system environment)
export APP_ENV="production"
pnpm start
```

### Testing
Tests automatically load configuration from `.env.test`.
```bash
pnpm test
```

### Code Coverage

The project enforces a minimum code coverage of **80%**. To run coverage analysis:
```bash
pnpm test:coverage
```
This will generate reports in the `coverage/` directory (including an HTML report at `coverage/index.html`).
The build will fail if coverage drops below the 80% threshold.

## API Documentation

Start the server and visit:
http://localhost:3000/docs

## Architecture Overview

> **Note**: For a detailed deep-dive, please read the [Architecture Documentation](./docs/ARCHITECTURE.md).

- **Domain**: Pure TypeScript entities, Value Objects, and repository interfaces. No external deps.
- **Application**: Use Cases (Interactors) implementing business logic. Depends only on Domain.
- **Infrastructure**:
  - **DI**: `awilix` container for dependency injection.
  - **HTTP**: Fastify adapters, Routes, Controllers.
  - **Persistence**: MongoDB implementation with Data Mappers.
  - **Config/Logger**: Centralized configuration and logging.

## Environment Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `APP_ENV` | Application Environment (development, test, production, staging) | development | No |
| `API_PORT` | API Server Port | 3000 | No |
| `DB_MONGO_URI` | MongoDB Connection String (e.g., mongodb://localhost:27017/db) | - | **Yes** |
| `DB_MONGO_NAME` | Database Name | clean-arch-api | No |

See `.env.example` for a template.
