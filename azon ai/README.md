# AZON AI — Premium 3D AI Agent Command Center

An intelligent digital workforce that discovers leads, researches companies, qualifies
prospects, prepares outreach and coordinates sales operations — rendered as an interactive
3D headquarters with exactly **11 AI agents**.

![Command Center](docs/screenshot-command-center.png)

## What is in this repository

- **A working dashboard**, not a mockup: 10 pages, derived metrics, filters, CSV import and
  export, campaign creation, approval queue and an event-driven workflow.
- **An interactive 3D office** built with React Three Fiber: 11 desks, 11 agents, department
  zones, a Director dais, a lead-database column, a meeting area, a lounge, shelving, plants,
  lighting and contact shadows.
- **Status-driven animation**: typing while working, research poses, delegation beams,
  handoff cards, amber approval notices, green completion and red failure states.
- **An event-driven pipeline**: Scout → Researcher → Enricher → Qualifier → Contact Finder →
  Personalizer → Outreach → Follow-up → Reply Analyzer → Meeting Scheduler, coordinated by
  the AZON Director, with a human approval gate before outreach.
- **A skill library of 11 skills** in `.agents/skills/`, headed by `elite-designer` (skill 11).
- **An optional backend** with SSE, PostgreSQL schema and a mock email adapter.

![Analytics](docs/screenshot-analytics.png)

## Quick start

```bash
npm install
npm run dev          # http://localhost:12000
```

Production build:

```bash
npm run build
npm run preview      # http://localhost:12000
```

Optional API server (separate terminal):

```bash
npm run server       # http://localhost:8787
curl http://localhost:8787/api/health
```

Requirements: Node 18+ (Node 20+ recommended) and a WebGL-capable browser for the 3D view.
A 2D fallback appears automatically when WebGL is unavailable.

## The 11 agents

| # | Agent | Role |
| --- | --- | --- |
| 1 | **AZON Director** | Coordinates the workforce, assigns tasks and monitors workflows. |
| 2 | **Scout** | Discovers potential customers and businesses. |
| 3 | **Researcher** | Investigates companies, industries and relevant business information. |
| 4 | **Enricher** | Enriches company and contact records using available data sources. |
| 5 | **Qualifier** | Scores prospects against configurable ICP weights. |
| 6 | **Contact Finder** | Finds relevant business contacts and checks available contact data. |
| 7 | **Personalizer** | Creates individualised messaging based on prospect research. |
| 8 | **Outreach Agent** | Prepares and manages authorised email outreach. |
| 9 | **Follow-Up Agent** | Organises follow-up sequences and next actions. |
| 10 | **Reply Analyzer** | Classifies responses and identifies interested prospects. |
| 11 | **Meeting Scheduler** | Coordinates meeting availability and records confirmed bookings. |

Exactly 11 agents exist. Decorative objects, notification cards and workflow nodes are not
agents. Names and roles are editable in **Settings → Agent identity**.

## Workflow

```mermaid
flowchart LR
  D[AZON Director] --> S[Scout]
  S --> R[Researcher] --> E[Enricher] --> Q[Qualifier] --> C[Contact Finder]
  C --> P[Personalizer] --> O{Outreach Agent}
  O -->|human approval| F[Follow-Up Agent] --> RA[Reply Analyzer] --> M[Meeting Scheduler]
  O -.->|rejected| X[Run closed, nothing sent]
```

`src/lib/workflow.ts` defines the stages. `src/store/useStore.ts` runs the state machine:
delegation → running task → completion → approval gate → next stage. Every transition writes
an activity event, and the 3D scene renders only from those statuses. Pause, resume, stop and
retry operate on the same machine.

## Pages

| Page | What it does |
| --- | --- |
| Command Center | 8 live metrics, 3D office, inspector, pipeline strip, activity feed, approvals. |
| AI Agents | All 11 agents with status, task, counters, pause/resume and inspector. |
| Lead Generation | Campaign builder, ICP weights, targeting, progress, CSV export. |
| Prospects | Searchable table, stage/score/verification filters, duplicate flags, add, import, export, detail view. |
| Outreach Campaigns | Sequence editor, limits, approval queue, reply classification, opt-outs, safety controls. |
| Workflows | React Flow graph, start/pause/resume/stop, task queue, retry, run history. |
| Meetings | Confirmed/proposed/cancelled bookings with a confirm action. |
| Analytics | Funnel, event mix, agent throughput, campaign performance (Recharts). |
| Activity Logs | Filterable event stream with JSON export. |
| Settings | Workspace, motion and quality, agent identity, skill library, integrations, backend notes. |

## Demo mode versus production

The dashboard is honest about its data:

- A **Demonstration** banner is always visible; metrics and events are simulated.
- Email status is `unverified`, `guessed` or `missing` for every demo address. No address is
  shown as verified because no verification provider is connected.
- Demo domains use the reserved `.example` TLD and fictional company names.
- Outreach pauses for **human approval** and then uses a **mock adapter**. Nothing leaves the
  workspace.
- Confirming a meeting creates a local record; it does not write to a real calendar.

To go live: connect a real provider on the server, keep keys out of the bundle, replace the
seed dataset with database reads, and keep the approval gate enabled.

## Skill library (11 skills, elite-designer at the head)

`.agents/skills/` contains eleven skills. **Skill 11 is `elite-designer` and heads the
library**: it is listed first and sets the quality bar every other skill defers to.

| Order | Skill | Scope |
| --- | --- | --- |
| **11 · head** | **elite-designer** | Concept-first design process, hard system rules, never-do list, scored critique loop. |
| 01 | Orchestrator | S01–S10: intake, decomposition, routing, parallel work, delivery. |
| 02 | Trend Researcher | S11–S20: trends, competitor audits, pattern libraries. |
| 03 | Strategist | S21–S30: audience, format, message hierarchy, CTA, KPIs. |
| 04 | Copywriter | S31–S40: hooks, headlines, captions, claims check. |
| 05 | Art Director | S41–S50: brand kit, tokens, grid, palette, type pairing. |
| 06 | Thumbnail Designer | S51–S60: 16:9 composition, curiosity gap, legibility. |
| 07 | Carousel and Post Designer | S61–S70: story arc, continuity device, mobile type. |
| 08 | Poster and Graphic Designer | S71–S80: print, lockups, identity sheets, ad resizing. |
| 09 | Asset and Illustration | S81–S90: vectors, textures, cutouts, prompts, licensing. |
| 10 | Critic and Export | S91–S100: scoring, accessibility, QA, exports, feedback. |

Skills 01–10 come from the *Design Agency AI System* master prompt (10 agents, 104 skills).
Source material is preserved in `docs/source/`. The full index is in
`.agents/skills/README.md`; repository rules are in `AGENTS.md`.

## Architecture

```
src/
  lib/            types, 11-agent seed, pipeline, metrics, CSV, event metadata
  store/          Zustand store + workflow state machine
  components/
    scene/        Canvas, office, workstations, camera rig, handoff beam, fallback
    inspector/    agent inspector with task history and retry
    feed/         filterable activity feed
    workflow/     pipeline strip, React Flow graph, run status
    layout/       sidebar, top bar, search, notifications
    ui/           design-system primitives, logo, toast
  pages/          10 dashboard pages
server/           optional API, SSE, PostgreSQL, mock outreach adapter
.agents/skills/   11 skills (elite-designer at the head)
docs/             screenshots and source material
```

Rendering, agent logic, workflow execution, persistence and integrations are separate
modules. The 3D scene is lazy-loaded and subscribes to the store; it never owns business
state.

## Optional API server

`server/index.mjs` has no runtime dependencies unless you enable PostgreSQL.

| Endpoint | Method | Purpose |
| --- | --- | --- |
| `/api/health` | GET | Service, agent count, persistence and outreach mode. |
| `/api/agents` | GET | The 11 agent names (read-only mirror). |
| `/api/leads` | GET / POST | List or insert leads. |
| `/api/leads/import` | POST | Bulk insert up to 500 leads. |
| `/api/events` | GET / POST | Event log or append an event. |
| `/api/events/stream` | GET | Server-sent events for live updates. |
| `/api/approvals` | GET | Approval records. |
| `/api/approvals/:id/decide` | POST | Approve or reject. |
| `/api/outreach/send` | POST | Mock send; requires an approved approval id. |

Environment variables are documented in `.env.example`:

| Variable | Default | Notes |
| --- | --- | --- |
| `PORT` | `8787` | API port. |
| `DATABASE_URL` | unset | Enables PostgreSQL; requires `npm install pg` and `psql "$DATABASE_URL" -f server/schema.sql`. |
| `OUTREACH_MODE` | `mock` | `live` still requires a provider key and a real integration. |
| `EMAIL_PROVIDER_KEY` | unset | Server-only. Never referenced by frontend code. |

The server validates and size-limits input, rate-limits writes, blocks path traversal,
requires approval before a mock send, and never returns secrets. The dashboard currently runs
its demonstration workflow in the browser; wiring these endpoints into the UI is the next
production step and is intentionally not faked.

## Design system

- Midnight navy surfaces (`#060a13`), electric blue `#4C8DFF`, violet `#8B5CF6`,
  lavender `#C7B7F2`, ivory `#F3EFE7`, amber `#E8B25C`, mint `#48C79A`, coral `#F0716B`.
- 8px spacing rhythm, consistent radii, 1px hairlines, restrained glow, no stacked effects.
- Space Grotesk for display, Inter for body, JetBrains Mono for labels and figures.
- Body contrast ≥ 4.5:1; large text ≥ 3:1; focus rings on every interactive control.

## Performance and accessibility

- Lazy-loaded 3D bundle, clamped device pixel ratio, one shadow-casting light, static contact
  shadows on high quality only.
- Three quality levels: high, balanced (default) and performance.
- 2D office fallback when WebGL is unavailable; every action still works.
- `prefers-reduced-motion` and a manual Reduce motion switch stop idle animation.
- Keyboard: `/` or `⌘K` focuses search, `Esc` closes overlays, skip-to-content link, labelled
  inputs and buttons.

## Verified in this build

- `npm run typecheck` and `npm run build` pass.
- The office renders 11 workstations and 11 agents; clicking one focuses the camera and opens
  the inspector.
- Starting a workflow lights the Director, delegates each stage, updates agent statuses, the
  task queue, the graph, metrics and the activity feed.
- The outreach stage pauses for approval; approving resumes the run, rejecting closes it
  without sending.
- Pause, resume, stop and retry behave as described.
- CSV import/export, prospect filters and campaign creation work.
- `node --check server/index.mjs` passes; `/api/health` reports 11 agents.

## Known limits

- The 3D agents are stylised figures, not photoreal humans.
- The browser workflow engine is a demonstration; production execution belongs on the server.
- No email, verification or calendar provider is connected.
- The dashboard's default view is desktop-first; layouts reflow on mobile and the office
  supports touch orbit/zoom.
