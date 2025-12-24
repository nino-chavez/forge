# Forge: One-Pager

> **Everything you need to know in 60 seconds.**

---

## What It Is

**Opinionated toolchain for reliable AI code generation**

```
forge new <app>        # scaffolds a deployable app
forge feature "<desc>" # AI generates from spec
forge test             # verifies correctness
forge deploy           # ships to production
```

---

## The Problem

![React Era AI Failure Pattern](diagrams/react-failure-pattern.svg)

Result: Senior devs debugging AI spaghetti

---

## The Solution

![Primitive-First Pattern](diagrams/primitive-first-pattern.svg)

Result: >85% compile success (target)

---

## The Stack

| Layer | Choice | Why |
|-------|--------|-----|
| **Core (80%)** | Go + HTMX + Templ | Primitives, not frameworks |
| **Islands (20%)** | Svelte 5 | Escape hatch for complexity |
| **Database** | PostgreSQL + sqlc | SQL, not ORM |
| **Real-time** | SSE (stdlib) | No WebSockets needed |
| **Deploy** | Fly.io | Go-native, edge |

**Bundle size:** <50kb (target)
**Dependencies:** Minimal (stdlib-first)

---

## The Approach

![Forge Phases](diagrams/forge-phases.svg)

---

## Six Conventions

![Six Conventions](diagrams/six-conventions.svg)

---

## Hypotheses Being Tested

| ID | Claim | Target | How |
|----|-------|--------|-----|
| H1 | Go+HTMX produces reliable AI code | >85% | Track compile success |
| H2 | HTML simpler than React | Fewer bugs | Compare implementations |
| H5 | SQL more AI-friendly than ORM | >90% | Track query correctness |

**Tracking:** `.forge/ai-generations/YYYY-MM-DD/`

---

## Current Status

```
[DONE] Research complete
[DONE] Stack decided (Go + HTMX + Svelte islands)
[DONE] Context engineering adopted
[NEXT] rally-hq initialization
[    ] First feature deployed
[    ] Hypotheses validated
[    ] forge new extracted
[    ] forge feature working
```

---

## Success = Proof

**rally-hq deployed + hypotheses validated = patterns work**

Then extract into `forge new` tooling.

---

## The Bottom Line

We're betting that **primitive-first conventions** can make AI code generation reliable enough for production.

Building rally-hq to prove it.

---

## Read More

- **This** → You just read it
- **[EXECUTIVE-SUMMARY.md](./EXECUTIVE-SUMMARY.md)** → 5-minute deep dive
- **[README.md](./README.md)** → Full project overview
- **[INDEX.html](./INDEX.html)** → Complete documentation

---

**Status:** Foundation Phase
**Updated:** Dec 23, 2025
