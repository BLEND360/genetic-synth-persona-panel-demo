# Focal Point

A template for building cinematic workflow demos. Use this template, replace the example content
with your domain story, and use Claude Code + the visual layout editor to build your demo.

> [!TIP]
> **See what Focal Point can produce:** [Live Demo →](https://demo.blend360.app/rfm-agentic-demo/)

## Quick Start

```bash
# 1. Click "Use this template" on GitHub to create your repo, then:
git clone <your-new-repo-url>
cd <your-repo-name>
npm install
npm run dev
```

Open http://localhost:5173. Press **Space** to start playback.

To receive engine updates later:

```bash
git remote add upstream https://github.com/BLEND360/focal-point.git
git fetch upstream && git merge upstream/main
```

Engine changes only touch `packages/engine/`. Your content in `src/` merges cleanly.

## What You Get

- **Cinematic engine** (`packages/engine/`) — playback, camera, layout, narrator, overlays
- **8-node example demo** — branching workflow with notification, integration, and custom extension nodes
- **Runtime layout editor** — press L to toggle, drag nodes, press E to export positions
- **Full toolchain** — Vite, TypeScript, Tailwind CSS, Biome, Vitest, Playwright

## Anatomy of a Demo

A Focal Point demo is composed of these building blocks:

| Layer | What it is | You define it in |
|-------|-----------|-----------------|
| **Canvas** | The zoomable workflow graph — nodes, edges, and annotations on an interactive surface | `App.tsx` |
| **Nodes** | Step representations on the canvas. 11 built-in types (setup, reasoning, action, notification, integration, etc.) with icons and status indicators | `src/data/steps/` |
| **Edges** | Animated connections between nodes. Color-coded by state — gray when inactive, accent-colored with marching ants when active | Automatic from step `next[]` |
| **Groups** | Dashed-border containers that visually group branching paths (e.g., "Analysis Path") | `src/data/groups.ts` |
| **Annotations** | Lightweight text labels on the canvas with optional directional arrows | `src/main.tsx` |
| **Detail Panel** | A floating overlay bubble anchored to the active node, containing cards | Automatic |
| **Cards** | Sequential content items inside the panel — revealed one at a time with animation. Types: `thinking`, `result`, `execution`, `outcome`, `teamsApproval`, and more | Step `cards[]` |
| **Renderers** | What renders *inside* cards — tables, charts, forms, stats grids, reasoning text | Card `content` field |
| **Narrator** | A top-left bubble with animated text describing what the agent is doing | Step `narrator` field |
| **Playback** | Auto-advancing engine that walks through steps, reveals cards, and moves the camera | `src/data/playbackSequence.ts` |

The data flow: **Steps** (your content) → **Layout** (positions on canvas) → **Playback** (reveal order + timing) → **Components** (render everything).

## Project Structure

```
src/
  main.tsx                 # Bootstrap: definePresentation + initStore + render
  app/
    App.tsx                # App shell: MainLayout + CinematicCanvas (theme, cards, renderers)
  data/
    steps/                 # Step graph — your demo's content
      shared.ts            # Example: 8-node branching workflow
      index.ts             # Assembles all steps into demoGraph
    groups.ts              # Group definitions (for branching paths)
    positions.ts           # Node positions (use layout editor)
    playbackSequence.ts    # Narrative playback order
  components/
    workflow/nodes/        # Node type components (nodeTypes.ts + CustomNode.tsx)
    overlay/               # Custom card components (HighlightCard.tsx)
    renderers/             # Custom content renderers (CustomRenderer.tsx)
    layout/                # Header, MainLayout
packages/
  engine/                  # Cinematic engine (upstream-managed, don't edit)
docs/                      # Architecture, content authoring, layout editor
```

## How to Build Your Demo

Building a demo is a two-phase loop:

### Phase 1 — Generate Content (Claude Code)

Describe your workflow to Claude Code and it will create the content files:

- **Steps** — define each node in `src/data/steps/` (type, label, cards, narrator text, edges)
- **Groups** — organize branching paths in `src/data/groups.ts`
- **Playback sequence** — set the narrative order in `src/data/playbackSequence.ts`
- **Placeholder positions** — rough `{ x, y }` coordinates in `src/data/positions.ts`

At this point the demo runs but nodes may overlap or be misaligned.

### Phase 2 — Position Nodes (Layout Editor)

Use the visual layout editor to arrange nodes spatially:

1. Press **L** in dev mode to toggle layout mode (no restart needed)
2. Drag nodes into position — snap grid aligns vertical centers automatically
3. Resize group containers by selecting them and dragging handles
4. Press **E** to export positions to clipboard
5. Paste the result to Claude Code — it updates `src/data/positions.ts`
6. Press **L** to return to preview mode and verify

Repeat both phases until the demo looks and feels right.

See [docs/content-authoring.md](docs/content-authoring.md) for the full guide and
[docs/layout-editor.md](docs/layout-editor.md) for editor controls.

## Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm test` | Unit tests |
| `npm run test:e2e` | E2E tests |
| `npm run check` | Lint check |
| `npm run format` | Auto-fix lint |

## Documentation

- [Architecture](docs/architecture.md) — module map, data flow, three-pillar design
- [Content Authoring](docs/content-authoring.md) — how to add steps, cards, paths
- [Layout Editor](docs/layout-editor.md) — visual positioning tool
- [CLAUDE.md](CLAUDE.md) — instructions for Claude Code
