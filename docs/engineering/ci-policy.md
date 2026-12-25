# CI Policy

This document clarifies what runs in GitHub CI and why.

## Type Generation (OpenAPI → SDK)

- CI generates the types, from the committed OpenAPI schema and not from the network: its build step runs `sdk-codegen` and `build`.
- A local build may generate them too, through the Turbo task graph.
- The generated files stay in version control. If the OpenAPI schema changes, run `pnpm sdk-codegen` locally and commit the changes.

See [ADR-121](../architecture/architectural-decisions/121-quality-gate-surfaces.md) for what runs where, and [ADR-043](../architecture/architectural-decisions/043-codegen-in-build-and-ci.md) for what still holds of the older record.

## Build

- Local: `pnpm build` may trigger `sdk-codegen` through the graph.
- CI: `turbo run sdk-codegen build` generates and builds.

## Tests

- Unit, integration, and e2e tests run in CI. External APIs are used only where tests explicitly opt in.

## Linting and Formatting

- ESLint and Prettier run to enforce code style and correctness.

## Docs

- API docs generation is run only where needed. In CI we avoid network-dependent regeneration steps.
