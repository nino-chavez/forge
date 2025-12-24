# .forge Directory

This directory contains Forge-specific metadata and AI generation tracking.

## Directory Structure

```
.forge/
├── ai-generations/     # Temporal memory for AI code generation quality
│   └── YYYY-MM-DD/    # Daily directories
│       ├── task-name.json
│       └── metrics.json
└── README.md          # This file
```

## AI Generations Tracking

The `ai-generations/` directory implements the **file-system-as-memory** pattern from [Context Engineering Skills](https://github.com/muratcankoylan/Agent-Skills-for-Context-Engineering).

### Purpose

Track AI code generation quality over time to validate Forge hypotheses:

- **H1:** Go + HTMX produces more reliable AI code (target: >85% compile success)
- **H2:** HTML responses simpler than JSON→JS→DOM (measure: fewer bugs)
- **H5:** sqlc more AI-friendly than ORMs (measure: >90% correct queries)

### Record Format

Each generation is tracked in a JSON file:

```json
{
  "timestamp": "2025-12-23T10:30:00Z",
  "task": "create-tournament-handler",
  "ai_provider": "claude-sonnet-4",
  "compile_success": true,
  "error_count": 0,
  "errors": [],
  "context_tokens": 15420,
  "response_tokens": 842,
  "iteration": 1,
  "pattern": "htmx-handler",
  "file_created": "internal/handler/tournament.go"
}
```

### Daily Metrics

Each day includes a `metrics.json` aggregating all generations:

```json
{
  "date": "2025-12-23",
  "total_generations": 12,
  "compile_success_rate": 0.916,
  "average_error_count": 0.25,
  "average_iterations": 1.08,
  "patterns": {
    "htmx-handler": {"count": 5, "success_rate": 1.0},
    "templ-component": {"count": 4, "success_rate": 0.75},
    "sql-query": {"count": 3, "success_rate": 1.0}
  }
}
```

### Usage

Records are created automatically when using Forge's AI-assisted tools (Phase 3).

For manual tracking during Phase 1:

```bash
# After AI generates code, record the result
forge record-generation \
  --task "create-tournament-handler" \
  --success true \
  --pattern "htmx-handler" \
  --file "internal/handler/tournament.go"
```

### Analysis

View cumulative metrics:

```bash
# View today's metrics
forge metrics today

# View weekly trend
forge metrics week

# Validate hypothesis H1
forge metrics hypothesis H1
```

### Retention

- Daily records: Kept indefinitely (small JSON files)
- Used for longitudinal analysis and hypothesis validation
- Included in version control to track progress over project lifetime

---

## References

- [Context Engineering Analysis](../research/CONTEXT-ENGINEERING-ANALYSIS.md)
- [Memory Systems Skill](https://github.com/muratcankoylan/Agent-Skills-for-Context-Engineering/tree/main/skills/memory-systems)
- [Forge Progress Tracking](../PROGRESS.md)
