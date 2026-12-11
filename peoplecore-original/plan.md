# PeopleCore implementation plan

## Product slice

PeopleCore will ship as a desktop-first HRMS operations console with a responsive employee self-service surface. The first working slice combines employee directory, attendance exceptions, leave approvals, payroll readiness, audit activity, and an AI-assisted policy search panel. It uses synthetic data and labels demo behavior clearly.

## Selected skills from the brief

- React + TypeScript for typed component boundaries and reusable UI.
- Tailwind CSS for responsive layout and consistent design tokens.
- TanStack Query/tRPC for typed data loading and cache-aware mutations.
- Node.js + Express/tRPC for server-owned business actions and consistent errors.
- Drizzle + managed MySQL for the user foundation and future HR entities.
- RBAC and resource-level authorization represented in role-aware views and policy cards.
- Transaction/idempotency seams for leave approvals and payroll actions.
- FastAPI, Redis/BullMQ, Docker, CI, and external integrations are represented as explicit operational seams in the UI and roadmap; they are not falsely presented as live integrations in this first slice.
- AI extension uses a deterministic local policy assistant UI with source references, feedback, loading/error states, and an AI-off path.

## Design

### Design movement

Quiet operations console: linear Swiss dashboard structure with a human-services editorial tone.

### Core principles

1. Decision density: put approvals, exceptions, and payroll readiness before decorative analytics.
2. Calm urgency: use a warm paper background, deep ink, and one coral accent for items requiring attention.
3. Traceability: pair every consequential action with a state, owner, timestamp, and audit cue.
4. Progressive disclosure: keep the dashboard scannable, with drawers and compact detail panels for deeper context.

### Color philosophy

A parchment background keeps the product grounded and human. Ink establishes trust and hierarchy. Coral is reserved for action or risk; teal is used for verified, completed, and system-health states. Muted slate supports dense operational metadata without competing with decisions.

### Layout paradigm

Asymmetric two-rail console: a persistent left navigation rail, a dense central work surface, and a narrow right activity rail. Mobile collapses to a top bar and stacked cards.

### Signature elements

- Coral "attention rail" for approvals, exceptions, and pending actions.
- Compact status chips with explicit state words rather than color-only meaning.
- Vertical audit pulse showing what changed, by whom, and when.

### Interaction philosophy

Every action provides visible state feedback. Risky actions show a confirmation step, explain the impact, and append an audit event. The AI panel is assistive: it cites sources, accepts correction, and never blocks a core workflow.

### Animation

Use restrained 150–220ms opacity/translate transitions for drawers and status changes. Avoid ambient motion. Loading uses pulse on skeletons; success uses a short check transition.

### Typography system

Use Inter for application text and IBM Plex Mono for IDs, timestamps, and audit metadata. Headings use tight 700 weight. Body text stays at 13–15px with strong contrast and generous line height.

### Brand essence

PeopleCore is the calm operating system for the employee lifecycle: human, accountable, and ready for payroll day.

### Brand voice

Headlines: direct and operational. CTAs: specific and reversible where possible. Microcopy examples: "Approve 3 leave requests" and "Payroll ready for review".

### Wordmark & mark

A compact wordmark with a coral circular node and three offset lines, suggesting people, reporting relationships, and a reliable system of record.

### Signature brand color

Coral `#E85D4A`, used only for attention and primary action.

## Project structure

- `client/src/pages/Home.tsx`: dashboard shell and workflow interaction state.
- `client/src/App.tsx`: route registration and providers.
- `client/src/index.css`: tokens, responsive layout, and component utilities.
- `server/routers.ts`: typed PeopleCore snapshot and demo action procedures.
- `drizzle/schema.ts`: existing user foundation; future HR entities will be added as migrations after domain approval.
- `public/manus-routes.json`: route manifest for Preview and publishing.

## Backend approach

The initial slice uses a typed public snapshot procedure for synthetic demo data so reviewers can open Preview without a login barrier. Demo actions return explicit state transitions and audit entries. Production auth remains available through the starter's Manus OAuth foundation, and future HR records should move into protected procedures once the employee tables are introduced.
