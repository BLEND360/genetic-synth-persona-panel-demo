# Claude Instructions

## Project Overview

This is a **template repository** for building cinematic demos powered by the Focal Point engine.
Create a new repo from this template, replace the example content in `src/` with your domain story,
and use Claude Code plus the layout editor to build your demo.

**Tech stack:** React 19, TypeScript strict, Vite, Zustand 5, ReactFlow 12, Framer Motion,
Tailwind CSS v4, Recharts, Biome (lint + format).

## Engine Boundary — Do Not Modify

`packages/engine/` is the **cinematic engine** — a reusable presentation framework maintained
upstream. **Never modify files inside `packages/engine/`**. Treat it like a dependency:

- **Read** engine source to understand APIs, types, and behavior — this is encouraged.
- **Import** from `@blend/cinematic-engine` (the barrel) in your app code.
- **Never edit** engine files. All customization goes through the engine's public API:
  config (`StoreConfig`), registries (`CardRegistry`, `RendererRegistry`), and theme (`EngineTheme`).

If you encounter a bug or limitation in the engine, document it and report it upstream —
do not patch `packages/engine/` locally.

### Keeping the Engine Up to Date

Repos created from this template should add an upstream remote to pull engine updates:

```bash
# One-time: add the upstream remote
git remote add upstream https://github.com/BLEND360/focal-point.git

# Pull latest engine changes (only touches packages/engine/)
git fetch upstream
git merge upstream/main
```

Engine updates only change `packages/engine/`. Your content lives in `src/` — a separate
directory — so merges are clean with no conflicts.

## Architecture

Three pillars plus content and components:

| Pillar / Layer | Directory | Responsibility |
|----------------|-----------|----------------|
| **Content** | `src/data/` | Steps, groups, positions, group bounds, playback sequence |
| **Layout** (the world) | `packages/engine/src/layout/` | Node/edge resolution, layout mode, editor state |
| **Camera** (the lens) | `packages/engine/src/camera/` | Viewport mechanics — follow active node, animation time |
| **Playback** (the director) | `packages/engine/src/playback/` | Narrative time — what's revealed, scene state, auto-advance |
| **Engine** (junction) | `packages/engine/src/core/` | Thin hub — single Zustand store + `EngineStore` type |
| **Components** | `src/components/` | Canvas, overlay, panels, playback controls, nodes |

Pillar relationships:
- **Playback → Layout**: "reveal these nodes" (filters the scene)
- **Playback → Camera**: "look here" (camera targets per sequence entry)
- **Camera** reads Layout positions (read-only)

See [docs/architecture.md](docs/architecture.md) for the full module map and data flow.
See [docs/content-authoring.md](docs/content-authoring.md) for how to add/modify content.

## Key Files

| File | Purpose |
|------|---------|
| `src/data/groups.ts` | Central group definitions (`Record<string, Group>`) — semantic only |
| `src/data/positions.ts` | Absolute `{x, y}` for every node + `groupBounds` for group visuals |
| `src/data/steps/index.ts` | Merges all steps into `demoGraph`, exports graph helpers |
| `src/data/playbackSequence.ts` | Explicit playback order |
| `src/main.tsx` | Bootstrap — `definePresentation()` + `initStore()` + render |
| `src/app/App.tsx` | App shell — MainLayout + CinematicCanvas (theme, cards, renderers as props) |
| `src/components/workflow/nodes/nodeTypes.ts` | Node type registry — maps step types to components |
| `src/components/workflow/nodes/CustomNode.tsx` | Example custom node component |
| `src/components/dev/DevToolbar.tsx` | Dev-only toolbar component |
| `packages/engine/src/types.ts` | Step, Group, CardConfig, PlaybackSlice |
| `packages/engine/src/core/storeTypes.ts` | StoreConfig, EngineStore |
| `packages/engine/src/core/createStore.ts` | Single Zustand store factory + singleton |
| `packages/engine/src/playback/useSceneState.ts` | Derives styled ReactFlow nodes/edges from store state |
| `packages/engine/src/layout/resolveLayout.ts` | Produces ReactFlow nodes/edges from graph + positions + groups |
| `packages/engine/src/layout/layoutMode.ts` | `LAYOUT_MODE` env flag for dev layout editing |
| `packages/engine/src/definePresentation.ts` | Validates config (group refs, positions, sequence) |

## Example Demo Structure

The template ships with an 8-node branching demo:

```
connect → explore → ┬─ deep-dive → recommend → notify   (Path A)
                    ├─ quick-win → apply-fix              (Path B)
                    └─ showcase                           (Path C — custom extensions)
```

- **Shared trunk:** connect (setup), explore (briefing)
- **Path A — Deep Analysis:** deep-dive (reasoning), recommend (action), notify (notification/Teams)
- **Path B — Quick Win:** quick-win (intelligence), apply-fix (integration/Jira)
- **Path C — Custom Extensions:** showcase (custom node, card, renderer)
- **Finale:** camera-only zoom-out showing the full graph

## Content Authoring Workflow

Content authoring is a two-phase process:

1. **Phase 1 — Generate (Claude Code):** Create steps, cards, playback sequence,
   and placeholder positions in source code. The demo runs but layout may be rough.
2. **Phase 2 — Position (Layout Editor):** Press **L** in dev mode to toggle layout mode
   (no restart needed). Drag nodes into position, press **E** to export, and paste the
   result for Claude Code to update `src/data/positions.ts`. Press **L** again to preview.

See [docs/content-authoring.md](docs/content-authoring.md) for the full guide and
[docs/layout-editor.md](docs/layout-editor.md) for editor controls.

## Common Tasks

### Add a Step

Use **kebab-case** for step IDs (e.g., `data-review`, `send-alert`). IDs must be unique across the entire graph.

1. Add the `Step` object to a file in `src/data/steps/` (or create a new path file).
   Every step requires: `id`, `type`, `label`, `description`, `next`, `cards`, and `narrator`.
   The `narrator` field is voiceover text shown in the narrator bubble during playback.
2. Update the predecessor's `next[]` to point to your new step
3. Add a placeholder position in `src/data/positions.ts` (space nodes ~320px apart
   horizontally, branch vertically at ~160px intervals from the trunk)
4. Add to `src/data/playbackSequence.ts`
5. Use layout mode (press **L**) to visually position the node, then press **E** to export

> **`next[]` vs `playbackSequence`:** The `next` array defines **graph topology** — visible
> edges on the canvas. The `playbackSequence` defines **narrative order** — what the audience
> sees and when. They are independent. A step can appear early in the sequence but late in the
> graph, or vice versa. Think of `next[]` as the map and `playbackSequence` as the tour route.

### Add a Branching Path

1. Create `src/data/steps/pathX.ts` exporting a `Step[]` array
2. Give each step a unique ID (e.g., `x-entry`, `x-analysis`)
3. Define the group in `src/data/groups.ts` and set `group: "yourGroup"` on each step
4. Add the first step's ID to the branching node's `next[]` array
5. Import and spread the new steps in `src/data/steps/index.ts`
6. Add all new steps to `playbackSequence.ts`
7. Use layout mode to position

### Add a Custom Card Type

1. Create a card component in `src/components/overlay/` accepting `CustomCardProps`
   (imported from `@blend/cinematic-engine`):
   ```ts
   interface CustomCardProps {
     card: { type: string; [key: string]: unknown };
     onComplete?: () => void;
   }
   ```
2. **You must call `onComplete()`** to advance to the next card — without it the card stack
   freezes. For fire-and-forget cards, use `ContentCard`'s `onMount` prop.
3. Register it in `src/app/App.tsx` in the `appCards` registry (passed to `CinematicCanvas`)
4. Use `{ type: "yourType", ...data }` in step `cards[]`

**Reference:** `src/components/overlay/HighlightCard.tsx`

#### ContentCard Helper

Custom cards typically wrap their content in `ContentCard` (from `@blend/cinematic-engine`):

```ts
<ContentCard variant="yourType" title="Title" icon="chart" onMount={onComplete}>
  {children}
</ContentCard>
```

Props: `variant` (string — maps to `cardVariants` in theme, falls back to default),
`title?` (header text), `icon?` (see below), `children`, `onMount?` (called after mount).

Available `icon` keys: `brain`, `eye`, `database`, `table`, `chart`, `bolt`, `check`.

### Add a Custom Panel Renderer

1. Create a renderer component in `src/components/renderers/` accepting `RendererProps`
   (imported from `@blend/cinematic-engine`):
   ```ts
   interface RendererProps {
     content: PanelContent;
     onComplete?: () => void;
   }
   ```
   Cast `content` to your expected shape inside the component.
2. Register it in `src/app/App.tsx` in the `appRenderers` registry (passed to `CinematicCanvas`)
3. Use `{ type: "yourType", ...data }` in card `content`

**Reference:** `src/components/renderers/CustomRenderer.tsx`

### Add a Custom Node Type

1. Create a node component accepting `NodeProps` from `@xyflow/react` (or reuse engine's `BaseNode`).
   Include `<Handle type="target" />` and `<Handle type="source" />` for edge connections.
2. Register it in `src/components/workflow/nodes/nodeTypes.ts`
3. Add a `nodeStyles`, `nodeLabels`, and `nodeIcons` entry in the theme (`appTheme` in `App.tsx`)

**Reference:** `src/components/workflow/nodes/CustomNode.tsx`

`NodeStyle` fields for theme entries: `border` (Tailwind border class), `bg` (background class),
`badge` (badge classes), `iconColor` (icon class), `glowColor` (CSS rgba for active glow),
`glowAlpha` (CSS rgba for glow spread). See `defaultTheme` for examples.

### Adjust Timing

Set `cardRevealDelay` (ms between cards) or `postContentPause` (ms after all cards)
on the step object. Both are divided by the playback speed multiplier.

### Update Positions

Press **L** in dev mode to enter layout mode. Drag nodes, then press **E** to export.

When the user pastes exported positions, **replace the three exports** (`nodePositions`,
`annotationPositions`, `groupBounds`) in `src/data/positions.ts` with the pasted data.
Then run `npx @biomejs/biome check --write src/data/positions.ts` to fix formatting.

## StoreConfig Reference

```ts
interface StoreConfig {
  graph: Record<string, Step>;           // The step graph (nodes + edges)
  positions: Record<string, {x, y}>;     // Absolute positions for all nodes + annotations
  groups: Record<string, Group>;         // Group definitions (semantic)
  groupBounds?: Record<string, {x, y, width, height}>; // Group visual bounds (auto-computed if omitted)
  pathTransitions: Record<string, string>; // Reserved for future path-transition animations (pass {})
  initialStepId?: string;                // First step (defaults to graph root or sequence[0])
  playbackSequence?: PlaybackSequenceEntry[]; // Narrative order (independent of graph edges)
  annotations?: Annotation[];            // Canvas callout labels
  layoutMode?: boolean;                  // Enable layout editor (default: false)
}
```

### Annotation Fields

```ts
{ id: "ann-path-a", text: "Analysis Path", step: "deep-dive", arrow: "down-right" }
```

- `id` — unique ID, must also have a position entry in `annotationPositions`
- `text` — label text displayed on canvas
- `step` — step ID this annotation is tied to (revealed when that step is revealed)
- `arrow` — direction: `"down-right"`, `"down-left"`, `"up-right"`, `"up-left"`, or `"none"`

## Card Types Reference

**Engine built-in** (always available, no registration needed):

| Type | Purpose | Required fields |
|------|---------|-----------------|
| `thinking` | "Agent is thinking..." shimmer text | `text: string` |
| `observation` | Displays panel content (schema, stats) | `content: PanelContent`; optional `title`, `icon`, `height` |
| `result` | Table or chart with results | `content: PanelContent`; optional `title`, `icon`, `height` |
| `execution` | Tool call visualization | `calls: ToolCall[]`; optional `title`, `icon` |
| `outcome` | Outcome summary | `content: PanelContent`; optional `title`, `icon` |
| `priority` | Path-selection cards | `priorities: PriorityItem[]` |

**Engine-exported** (must register in `appCards` in `App.tsx`):

| Type | Purpose | Required fields |
|------|---------|-----------------|
| `teamsApproval` | Teams notification with approval animation | `channel`, `sender`, `title`, `body`; optional `toolCallName`, `toolCallDescription`, `footer` |

Import as: `import { TeamsApprovalCard } from "@blend/cinematic-engine";`

**Template examples** (in `src/components/overlay/` — modify or replace freely):

| Type | Purpose | Required fields |
|------|---------|-----------------|
| `highlight` | Colored callout card | `title`, `message`, `color` (`"purple"\|"blue"\|"green"\|"amber"`) |

### PanelContent Types

Builtin content types used in `observation`, `result`, and `outcome` cards:

| Type | Required fields | Example |
|------|----------------|---------|
| `table` | `columns: string[]`, `rows: Record<string, unknown>[]` | `{ type: "table", columns: ["Name", "Score"], rows: [{ Name: "Alice", Score: 95 }] }` |
| `chart` | `chartType: "bar"\|"line"\|"area"\|"scatter"`, `data: unknown[]` | `{ type: "chart", chartType: "bar", data: [{ month: "Jan", value: 120 }] }` |
| `stats` | `entries: StatsEntry[]` | `{ type: "stats", entries: [{ label: "Users", value: "3.2K", trend: "up", trendValue: "+12%" }] }` |
| `reasoning` | `text: string` | `{ type: "reasoning", text: "Step 1: Check constraints..." }` |
| `form` | `fields: FormField[]` | `{ type: "form", fields: [{ label: "Status", value: "Active" }] }` |
| `schema` | `nodes: Node[]`, `edgeDefs: ErdEdgeDef[]`, `defaultViewport?` | ERD diagram — see `src/data/schema.ts` for example |

`StatsEntry` fields: `label`, `value` (required); `trend` (`"up"|"down"|"flat"`),
`trendValue`, `status` (`"good"|"warn"|"critical"`), `subtitle` (all optional).

`ToolCall` fields (for `execution` cards): `id`, `name`, `description` (required);
`result?: PanelContent` (optional inline result panel).

`PriorityItem` fields (for `priority` cards): `path`, `title`, `description` (required);
`color?` (optional).

Add custom content types via `RendererRegistry` in `src/app/App.tsx`.

## Camera Control

Camera is controlled entirely through the **playback sequence** — there is no per-step
camera field. By default, the camera follows the selected node. Override with `camera`:

```ts
// Fit specific nodes in viewport
{ camera: { fit: ["step-a", "step-b", "step-c"] } }

// Manual viewport position
{ camera: { position: { x: 500, y: 300 }, zoom: 0.8 } }
```

**Finale pattern:** End your sequence with a camera-only entry that fits all nodes:
```ts
{ camera: { fit: ["node-1", "node-2", /* ...all node IDs... */] } }
```

## Designing Playback Sequences

The playback sequence controls the audience's narrative experience. Key patterns:

### Entry Types

| Form | When to use |
|------|-------------|
| `"step-id"` | Simple linear advance — select step, camera follows |
| `{ select: "id" }` | Same as string shorthand, but allows adding `reveal`/`camera` |
| `{ select: "id", reveal: ["a", "b"] }` | Branch point — reveal parallel paths while focusing one |
| `{ camera: { fit: [...] } }` | Camera-only — move viewport without changing active step |

### Patterns

- **Linear trunk:** Use string shorthand: `"step-1", "step-2", "step-3"`
- **Branch fan-out:** When paths diverge, reveal all branch entries at once:
  `{ select: "path-a-start", reveal: ["path-b-start", "path-c-start"] }`
- **Resume a branch:** After exploring path A, switch to path B (already revealed):
  `"path-b-start"` — it was revealed earlier, now it just gets selected
- **Dramatic zoom-out:** End with `{ camera: { fit: [all IDs] } }` — no step selected
- **Timing control:** Set `postContentPause` on steps to control how long to linger

### Reveal Rules

- `reveal` is **additive and permanent** — once a node is revealed, it stays visible
- `select` automatically reveals the selected node (no need to also list it in `reveal`)
- Nodes not yet revealed are invisible on the canvas (not dimmed — fully hidden)
- The initial step is auto-revealed at playback start

### Auto-advance Behavior

During autoplay, after a step's cards are fully revealed:
1. Wait `postContentPause` ms (default 3000, divided by speed multiplier)
2. Advance to the next sequence entry
3. If the next entry has a `select`, wait `cardRevealDelay` ms between each card

Manual advance (ArrowRight / clicking a node) skips the pause.

## Node Types Reference

Engine built-in node types (all customizable via theme):

| Type | Purpose | Built-in style |
|------|---------|---------------|
| `setup` | Initial setup / connection | Cool gray |
| `briefing` | Data review / orientation | Primary blue |
| `steering` | Path selection / branching | Primary blue |
| `focus` | Path-specific focus | Amber |
| `intelligence` | AI/ML query node | Purple |
| `reasoning` | Agent reasoning / analysis | Amber |
| `action` | Action / delivery | Green |
| `options` | Multiple choice options | Blue |
| `decision` | Decision checkpoint | Green |
| `notification` | Teams notification (dedicated node component) | Purple (Teams) |
| `integration` | External system integration (dedicated node component) | Slate |
| `custom` | Custom extension (template example) | Pink |

The `notification` and `integration` types have dedicated node components with logos
and status badges. The `custom` type is a template example (`CustomNode.tsx`).
All other types use the generic `BaseNode` component with theme-driven rendering.
Register additional types in `nodeTypes.ts` and add styles in the theme.

## Icons

- **UI icons:** Use [Lucide](https://lucide.dev/) (`lucide-react`) — already a project dependency.
  Import any icon: `import { Brain, ChartBar, Zap } from "lucide-react";`
- **Company logos:** Use [Lobe Icons](https://lobehub.com/icons) (`@lobehub/icons`) for
  brand logos (OpenAI, Anthropic, Salesforce, etc.) in custom nodes or cards.
- **Theme node icons:** The `nodeIcons` theme field accepts any `FC<{ className?: string }>` component.
  Use Lucide icons here.

## Useful Engine Imports

Everything is imported from `@blend/cinematic-engine`. Key exports:

| Category | Imports |
|----------|---------|
| **Types** | `Step`, `Group`, `CardConfig`, `PanelContent`, `Annotation`, `CustomCardProps`, `RendererProps` |
| **Store** | `StoreConfig`, `EngineStore`, `definePresentation`, `initStore`, `useEngineStore` |
| **Components** | `CinematicCanvas`, `BaseNode`, `NotificationNode`, `IntegrationNode`, `ContentCard` |
| **Registries** | `CardRegistry`, `RendererRegistry` |
| **Theme** | `EngineTheme`, `defaultTheme`, `useEngineTheme` |
| **Hooks** | `useActiveStep`, `usePlaybackControls`, `useRevealedNodeIds`, `useVisitedStepIds` |
| **Graph helpers** | `getRootId`, `getDescendants`, `getAncestors`, `getConnectedBranch`, `getGroupStepIds` |
| **Utilities** | `cn` (clsx + tailwind-merge), `useTypewriter` |

## Build & Lint

```bash
npm run dev        # Vite dev server
npm run build      # Production build (tsc + vite)
npx tsc --noEmit   # Type check only
npx @biomejs/biome check src/   # Lint + format check
npx @biomejs/biome check --write src/   # Auto-fix
```

## Testing

```bash
npm test           # Run unit tests (Vitest)
npm run test:watch # Watch mode
npm run test:ui    # Vitest UI
npm run test:e2e   # E2E tests (Playwright, auto-starts dev server)
```

**Unit tests** live in `packages/engine/src/` (engine internals).
**E2E tests** live in `e2e/` (full demo tests — add your own here).

## Dev Mode

In dev mode (`npm run dev`), a shortcuts reference panel appears in the bottom-left corner.
It shows available keyboard shortcuts for the current mode and is hidden in production builds.

| Key | Action |
|-----|--------|
| **L** | Toggle between layout mode and preview mode (no restart needed) |
| **Space** | Play / pause playback |
| **ArrowRight** | Next step |
| **ArrowLeft** | Go back to previous focused node |
| **Home** | Go to start |
| **End** | Jump to end |
| **Escape** | Close overlay panel |
| **E** | Export positions (layout mode) |
| **P** | Export ERD positions (when ERD panel is open) |

## Git Workflow

**Always use feature branches** — never commit directly to main.

Branch naming: `feat/description`, `fix/description`, `refactor/description`.

Push with `-u` flag: `git push -u origin HEAD`, then open a PR.

## Deployment

Set `VITE_BASE_PATH` for production deploys with a subpath:

```bash
VITE_BASE_PATH="/your-demo/" npm run build
```

**All content changes go in `src/`** — never modify `packages/engine/`.
