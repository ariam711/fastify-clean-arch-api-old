# Changelog

All notable changes to this project will be documented in this file.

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
