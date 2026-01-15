# Contributing

We welcome contributions! Please follow these guidelines to ensure a smooth process.

## Development Workflow

1.  **Fork and Clone**: Fork the repository and clone it locally.
2.  **Install Dependencies**: Use `pnpm` (version 9+).
    ```bash
    pnpm install
    ```
3.  **Environment Setup**: Copy `.env.example` to `.env` and configure it.
    ```bash
    cp .env.example .env
    ```
4.  **Branching**: Create a feature branch for your changes.
    ```bash
    git checkout -b feature/my-new-feature
    ```

## Code Quality

We strictly enforce code quality using **Biome** and **Vitest**.

-   **Linting & Formatting**:
    ```bash
    pnpm lint
    pnpm format
    ```
-   **Testing**:
    ```bash
    pnpm test
    ```
-   **Type Checking**:
    ```bash
    pnpm typecheck
    ```

## Commit Messages

We encourage using [Conventional Commits](https://www.conventionalcommits.org/).

-   `feat: add new task feature`
-   `fix: resolve null pointer in repository`
-   `docs: update architecture documentation`
-   `refactor: simplify use case logic`

## Pull Request Process

1.  Ensure all tests pass locally.
2.  Run `pnpm typecheck` to catch any TypeScript errors.
3.  Push your branch and open a Pull Request against `main`.
4.  The CI pipeline will automatically run checks.
5.  Wait for review and address any feedback.

## Architecture & Implementation

Please read the following documents to understand the project structure and how to add new features:

-   [Architecture Overview](./docs/ARCHITECTURE.md): High-level design and principles.
-   [Implementation Guide](./docs/IMPLEMENTATION_GUIDE.md): Step-by-step guide for adding new functionality.
