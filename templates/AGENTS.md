# AGENTS.md

> **Template for Forge projects.** Copy this file to your project root and customize for your domain.
>
> See [BUILD-TIME-AGENTS.md](../BUILD-TIME-AGENTS.md#agentsmd-project-level-standards) for documentation.

## Stack

- Go 1.23+ with net/http stdlib router
- Templ for HTML templates
- HTMX 2.x for interactivity
- Svelte 5 for islands (escape hatch only)
- PostgreSQL 16 with sqlc
- Tailwind CSS 4.0

## Commands

- `make dev` — Start development server with hot reload (uses Air)
- `make test` — Run all tests
- `make build` — Production build
- `make verify` — Run full verification pipeline
- `templ generate` — Regenerate Go code from .templ files
- `sqlc generate` — Regenerate Go code from SQL queries
- `golangci-lint run` — Run linter

## Code Style

### Go

- Handlers return HTML via Templ, not JSON (except for island APIs)
- All database access via sqlc-generated code in `internal/repository/`
- No ORMs — write SQL directly
- Use `internal/` for non-exported packages
- Error handling: wrap with context using `fmt.Errorf("context: %w", err)`
- Use `errors.Is()` and `errors.As()` for error checking
- Structured logging with `log/slog` or `zerolog`

### Templates (Templ)

- Components in `templates/components/`
- Pages in `templates/pages/`
- Layouts in `templates/layouts/`
- All reusable components must be registered in `templates/registry.go`
- Use semantic HTML elements
- Include ARIA attributes for accessibility

### HTMX

- Prefer `hx-get`/`hx-post` over JavaScript
- Use SSE (`hx-ext="sse"`) for real-time updates
- Return HTML partials, not JSON
- Always include `hx-swap` attribute explicitly
- Use `hx-indicator` for loading states
- Use `hx-target` to specify swap target

### Islands (Svelte)

- **ONLY use for:** drag-drop, rich text editing, complex charts, gesture interactions
- If HTMX can do it, don't use an island
- Self-contained with props, no global state
- Mount via `data-island` attribute
- TypeScript required
- No `any` types

### SQL (sqlc)

- All queries in `internal/repository/queries.sql`
- Use named parameters: `$1`, `$2`, etc.
- Include annotations: `-- name: QueryName :one/:many/:exec/:execrows`
- No raw SQL strings in handlers or services
- Use transactions for multi-step operations

## Testing

- Handler tests use `net/http/httptest`
- Service tests use mocks for repository layer
- Repository tests run against test database (testcontainers)
- Templates have snapshot tests
- Run `go test -race ./...` before pushing
- Minimum 80% coverage for new code

## Git Workflow

- Run `make verify` before committing
- Commit messages follow: `type(scope): description`
  - Types: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`
- No force pushes to `main`
- PRs require passing CI and one approval
- Squash merge to main

## Boundaries (Do Not Touch Without Review)

### Never Commit
- `.env` files (use `.env.example` for templates)
- API keys or secrets
- `vendor/` directory (if using modules)

### Require Human Review
- `migrations/` — Database schema changes are irreversible
- `internal/auth/` — Security-critical authentication code
- `internal/middleware/` — Request processing affects all routes
- `Dockerfile` and deployment configs

### Forbidden Patterns
- `any` type in TypeScript (islands)
- Inline SQL in handlers (`db.Query("SELECT...")`)
- JSON responses from handlers (use Templ)
- Global mutable state
- `panic()` in library code (return errors instead)

## Project Structure

```
cmd/
├── server/
│   └── main.go              # Entry point, router setup
internal/
├── handler/                 # HTTP handlers (thin, delegate to service)
├── service/                 # Business logic
├── repository/              # Database access (sqlc-generated)
│   ├── queries.sql          # SQL queries with sqlc annotations
│   └── db.go                # Generated code
├── ai/                      # AI service layer (if using runtime AI)
├── middleware/              # HTTP middleware
└── config/                  # Configuration loading
templates/
├── layouts/                 # Base layouts
├── pages/                   # Full page templates
├── components/              # Reusable components
└── registry.go              # Component whitelist
web/
├── islands/                 # Svelte island components
├── static/                  # Static assets
└── styles/                  # Tailwind CSS
migrations/                  # Database migrations
```

## AI Agent Instructions

When generating code for this project:

1. **Always check ComponentRegistry** before creating new components
2. **Run `make verify`** after making changes to ensure compliance
3. **Use table-driven tests** for Go test functions
4. **Prefer HTMX** over islands for interactivity
5. **Follow existing patterns** in similar files before inventing new ones
6. **Ask before modifying** files in the Boundaries section
