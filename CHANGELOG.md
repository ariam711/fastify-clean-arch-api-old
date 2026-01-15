# Changelog

All notable changes to this project will be documented in this file.

## [1.4.0] - 2026-01-16

### Fixed
- **Integration Tests**: Fixed `api.spec.ts` to use valid UUIDs, resolving validation errors and ensuring all 6 integration scenarios pass.
- **Unit Tests**: Updated `error-handler.spec.ts` to correctly match Fastify/TypeBox validation error structure.

### Changed
- **Documentation**: Comprehensively enhanced all test descriptions across `tests/` to follow `[Component] should [behavior] when [condition]` pattern.
- **Documentation**: Added detailed JSDoc comments to all test suites explaining purpose and scope.
- **Quality**: Verified 100% test pass rate (20 files, 115 tests) with improved test readability.

## [1.3.0] - 2026-01-15

### Added
- **Architecture**: Created generic `MongoBaseRepository` to implement DRY principle in persistence layer.
- **Interfaces**: Defined generic `UseCase` interface to enforce consistent structure across application layer.
- **Quality Gates**: Installed `husky` and `lint-staged` to enforce code quality on commit.
- **Documentation**: Added `CONTRIBUTING.md` and `docs/ARCHITECTURE.md`.
- **Security**: Added sensitive data redaction to logger configuration.

### Changed
- **Refactoring**: Refactored all repositories (`Task`, `Project`, `Label`) to extend `MongoBaseRepository`.
- **Refactoring**: Updated all Use Cases to implement the `UseCase` interface.
- **Refactoring**: Standardized `update` method in repositories to use `replaceOne` for better consistency.
- **Testing**: Updated test suite to align with architectural changes and achieved 98.5% coverage.
- **Linting**: Fixed all linting errors and enforced stricter rules.

## [1.2.0] - 2026-01-15

### Added
- **Test Coverage**: Achieved >95% test coverage across all layers (Domain, Application, Infrastructure).
- **Type Safety**: Introduced strict MongoDB document interfaces (`LabelDocument`, `ProjectDocument`, `TaskDocument`) to eliminate `any` types in persistence layer.
- **Documentation**: Added comprehensive JSDoc comments to Domain Entities, Value Objects, Repositories, and Use Cases.
- **Validation**: Added unit tests for Value Objects (`Slug`, `UniqueEntityId`) and Repositories.

### Changed
- **Type Safety**: Removed all instances of `any` type in the codebase, replacing them with specific types or interfaces.
- **Error Handling**: Improved error handler type definitions and mapping logic.
- **Dependency Injection**: Added explicit generic types to `container.resolve` calls in `main.ts` for better type inference.
- **Testing**: Refactored test suite to use correct module paths and improve isolation.

## [1.1.0] - 2026-01-15

### Added
- **Dependency Injection**: Integrated `awilix` for automated dependency management.
- **Structured Logging**: Added `pino` and `pino-pretty` for better observability.
- **Centralized Config**: Added `envalid` for environment variable validation and typing.
- **Value Objects**: Introduced `UniqueEntityId` and `Slug` to Domain layer.
- **Rich Entities**: Refactored `Task`, `Project`, `Label` to encapsulate behavior and use Value Objects.
- **Data Mappers**: Added Mappers to convert between Domain Entities and MongoDB persistence format.
- **Controllers**: Extracted HTTP logic from Routes into dedicated Controllers.
- **Error Handling Strategy**: Implemented map-based error handling in `errorHandler`.

### Changed
- **Persistence**: Decoupled `MongoDatabase` from `MongoMemoryServer` (MMS is now test-only).
- **Repositories**: Updated to use Data Mappers and strict types.
- **Use Cases**: Updated to use Rich Entities factories and return DTOs explicitly.
- **Routes**: Refactored to use Controllers resolved from DI container.
- **Tests**: Updated Unit and Integration tests to reflect architectural changes; Integration tests now use MMS via explicit setup.
- **Package Manager**: Enforced `pnpm` usage.

### Fixed
- Hardcoded dependencies in `main.ts` (replaced with DI container).
- Direct access to `process.env` (replaced with `config` module).
- Anemic Domain Model (added behavior to Entities).
