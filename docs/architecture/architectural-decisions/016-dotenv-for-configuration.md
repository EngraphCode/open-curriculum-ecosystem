# ADR-016: Use dotenv for Environment Configuration

## Status

Superseded by [ADR-116 (resolveEnv pipeline)](116-resolve-env-pipeline-architecture.md)

## Context

We need a way to manage configuration, particularly sensitive values like API keys. Options include:

- Environment variables only
- Configuration files (JSON, YAML)
- dotenv files
- Configuration services

The solution must be secure, developer-friendly, and work across environments.

## Decision

Use dotenv for local development configuration, with direct environment variables in production.

## Rationale

- **Developer Experience**: Easy to set up local configuration
- **Security**: .env files can be gitignored
- **Flexibility**: Works with existing environment variable patterns
- **Standard Practice**: Common pattern in Node.js ecosystem
- **Production Ready**: Can skip dotenv in production
- **Documentation**: .env.example serves as configuration documentation

## Consequences

### Positive

- Simple local development setup
- Clear separation of configuration from code
- Easy to document required variables
- Works seamlessly with CI/CD systems
- No configuration in version control

### Negative

- Additional dependency (though marked as external)
- Developers must copy .env.example to .env
- Risk of committing .env files accidentally
- Need to manage multiple .env files for different environments

## Implementation

- Use dotenv package for loading .env files
- Create .env.example with all required variables
- Add .env to .gitignore
- Load dotenv only in development
- Validate environment variables with Zod
- Document all variables in .env.example

## Operational Security Policy

Real credentials are expected only in untracked local environment files:

- Root workspace `.env`
- Workspace `.env.local` files

Tracked files, including `.env.example`, must contain placeholders only.
Every exception for a secret-like example, beyond what a rule itself states in
`.rules.gitleaks.toml`, is in `.gitleaks.toml` or, for one finding in history, in
`.gitleaksignore`; no comment in a file makes one.

Current enforcement:

- The commit hook scans what is staged, and the push hook the pushed commits
- CI secret scan step in `.github/workflows/ci.yml`, over the new commits
- By hand, for the whole history: `pnpm secrets:scan`, `pnpm secrets:scan:all` and
  `pnpm secrets:scan:all-refs`
