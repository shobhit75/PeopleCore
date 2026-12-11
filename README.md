# PeopleCore HRMS

PeopleCore is an HRMS / workforce-management learning project for employee lifecycle, attendance, leave, payroll, workforce analytics and responsible AI assistance.

## Repository contents

- `peoplecore-original/` — the original application source (React/Vite, Express, tRPC, Drizzle). The source archive was removed from this branch; it remains available in `main` history as `peoplecore.zip`.
- `docs/skills-roadmap.md` — complete required and complementary engineering skill roadmap.
- `docs/baseline-audit.md` — static audit of the source archive and prioritized implementation gaps.

## Advanced implementation

- [Executable platform core](platform-core/README.md)
- [Advanced architecture](docs/advanced-architecture.md)
- [Advanced skills implementation status](docs/advanced-skills-status.md)
- [Initial threat model](docs/threat-model.md)
- [AI, MCP and LangGraph integration contract](docs/ai-agent-integration.md)
- [Database performance and isolation](docs/database-performance-and-isolation.md)
- [WCAG and design-system standard](docs/wcag-and-design-system.md)

## Start here

1. Read [the skills roadmap](docs/skills-roadmap.md).
2. Read [the ZIP baseline audit](docs/baseline-audit.md).
3. Follow the commands in `peoplecore-original/README.md` to run the application.
4. Treat demo data and simulated state transitions as demos until replaced by persistent, authorized domain services.

## Assessment integrity

The assessment requires all 15 hands-on exercises, automated tests, documentation and demonstrable evidence. Mocked or partial integrations must be labelled honestly. Use synthetic employee data and sandbox integrations only.

## Current status

The archive baseline contains a React/TypeScript + Vite frontend, Node/Express + tRPC backend, Drizzle/MySQL user foundation, Vitest tests and a single-service Dockerfile. The audit documents the important gaps. The presence of a skill in the roadmap does not mean it has been implemented or verified.
