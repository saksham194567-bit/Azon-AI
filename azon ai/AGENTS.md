# AGENTS.md — AZON AI

Persistent repository context for coding agents.

## What this repo is

- **AZON AI**: a premium 3D AI-agent command center for lead generation and outreach.
- Frontend: React 18 + TypeScript + Vite + Tailwind + React Three Fiber/Drei + Zustand +
  React Flow + Recharts + Framer Motion.
- Optional backend: Node HTTP server with SSE, in-memory or PostgreSQL persistence, and a
  mock outreach adapter (`server/`).
- Skill library: `.agents/skills/` — 11 skills. **`11-elite-designer` is skill 11 and
  heads the library**; it governs all visual output.

## Hard invariants

1. **Exactly 11 agents.** Never add or remove an agent. Decorative objects, cards and
   workflow nodes are not agents.
2. Agent names and roles come from `src/lib/agents.ts` and are user-configurable in
   Settings. Keep the `AgentId` union in `src/lib/types.ts` in sync.
3. Animations follow real task state. No random or decorative "work" animation. Demo data
   must be labelled as a demonstration simulation.
4. Never claim verification that did not happen. Email status is `verified` only when a
   provider check exists; demo addresses use `.example` domains and stay `unverified`.
5. Outreach requires human approval (`settings.requireApproval`) and a mock adapter in
   demo mode. Secrets never enter the browser bundle.
6. Metrics are derived from application state (`src/lib/metrics.ts`), never hardcoded.

## Commands

```bash
npm install        # install dependencies
npm run dev        # dev server on http://localhost:12000
npm run typecheck  # tsc --noEmit
npm run build      # typecheck + production build
npm run preview    # serve the production build on port 12000
npm run server     # optional API/SSE server on port 8787
```

## Layout

```
src/
  components/scene/     # Canvas, office, workstations, camera rig, handoff beam
  components/inspector/ # agent inspector
  components/feed/      # activity feed
  components/workflow/  # pipeline strip, React Flow graph, run status
  components/layout/    # sidebar, top bar
  components/ui/        # design-system primitives
  lib/                  # types, agent seed, pipeline, metrics, CSV, seed data
  store/useStore.ts     # Zustand store + event-driven workflow engine
  pages/                # 10 dashboard pages
server/index.mjs        # optional API, SSE, Postgres, mock email adapter
.agents/skills/         # 11 skills, elite-designer at the head
```

## Workflow engine

`src/lib/workflow.ts` defines 10 stages. `useStore` drives them: delegation → running
task → completion → approval gate at outreach → next stage. Every transition emits an
`ActivityEvent`; the 3D scene renders from those statuses.

## Design rules

- Midnight navy surfaces, electric blue and violet accents, ivory/lavender office.
- 8px spacing rhythm, consistent radii, 1px borders, restrained glow.
- Space Grotesk display, Inter body, JetBrains Mono for labels and numbers.
- Body text contrast ≥ 4.5:1; large text ≥ 3:1.
- Respect `prefers-reduced-motion` and provide the 2D fallback when WebGL is missing.
