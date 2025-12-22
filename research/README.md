# Research Archive

> Research conducted December 2025 that led to Forge.
>
> **Status: Complete.** This is reference material, not active documentation.

---

## Summary

Explored whether to build a new "AI-native stack" from scratch. Conclusion: the thesis is valid (React patterns exceed AI's reasoning capacity) but alternatives aren't mature. The opportunity isn't a new framework - it's an opinionated workflow on top of proven tools.

This research is preserved for reference. Active project docs are in the parent directory.

---

## Documents

| Document | What It Contains |
|----------|------------------|
| [FRAMEWORK-COMPARISON.md](./FRAMEWORK-COMPARISON.md) | **NEW** — Assessment vs Rails, Spring Boot, LAMP, Django. Hits, misses, and gaps. |
| [RED-TEAM-ANALYSIS.md](./RED-TEAM-ANALYSIS.md) | Layer-by-layer gaps: Go vs Elixir, AG-UI vs A2UI, Svelte vs Web Components, EdgeDB vs Turso, MCP security issues |
| [AI-NATIVE-WEB-THESIS.md](./AI-NATIVE-WEB-THESIS.md) | Why React is wrong for agentic coding, what AI-friendly code looks like |
| [STACK-COMPARISON.md](./STACK-COMPARISON.md) | Decision matrices for framework/database/deploy choices |
| [OPPORTUNITIES.md](./OPPORTUNITIES.md) | Four buildable opportunities: component registry, primitives library, property tests, secure tool protocol |
| [AGENTIC-WEB-STANDARD.md](./AGENTIC-WEB-STANDARD.md) | Original "specification-first" approach (later revised - we build first, extract spec after) |
| [INDEX.html](./INDEX.html) | Visual presentation of all research (open in browser) |

---

## Key Conclusions

1. **Don't build novel infrastructure.** Use proven tools (Next.js, Postgres, Vercel) with opinions.

2. **Don't write specs first.** Rails, Spring, Django all extracted patterns from working apps. We build rally-hq first, extract Forge tooling after.

3. **The value is in the workflow.** `forge new` → `forge feature` → `forge test` → `forge deploy`. Not the runtime.

4. **Six core conventions emerged:**
   - Finite component registries
   - Server-first state
   - Typed primitives (Zod schemas)
   - Explicit workflows (state machines)
   - Property-based tests (derived from types)
   - File-based discovery

---

## Sources

### Research
- [Vibe coding problems](https://thenewstack.io/ai-contrarians-on-the-problems-with-vibe-coding/)
- [Blueprint First research](https://arxiv.org/html/2508.02721)
- [DeclarUI: AI code generation](https://dl.acm.org/doi/10.1145/3715726)

### Inspiration
- [The Ruby on Rails Doctrine](https://rubyonrails.org/doctrine)
- [Spring Boot Opinionated Defaults](https://www.javaguides.net/2024/09/why-is-spring-boot-called-opinionated.html)
- [HTMX: Hypermedia-Driven Applications](https://htmx.org/essays/hypermedia-driven-applications/)

### Landscape
- [AG-UI Protocol](https://www.copilotkit.ai/ag-ui)
- [Google A2UI](https://github.com/google/A2UI)
- [Microsoft Agent Factory](https://azure.microsoft.com/en-us/blog/agent-factory-designing-the-open-agentic-web-stack/)
