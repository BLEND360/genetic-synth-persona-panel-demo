# Content Authoring Guide

How to add steps, change card content, adjust timing, and extend the demo.

> **All content changes go in `src/`.** The engine at `packages/engine/` is upstream-managed
> and should never be modified. If the engine doesn't support something you need, report it
> upstream — don't patch locally.

## Recommended Workflow

Content authoring is a two-phase process: **generate** content with Claude Code, then **position** it visually in the layout editor.

### Phase 1: Generate Content (Claude Code)

Use Claude Code to create or modify the logical content:

1. **Steps** — Define step objects in `src/data/steps/` (type, label, description, cards, narrator text, `next` edges)
2. **Annotations** — Add callout labels in `src/main.tsx` annotations array (text, referenced step, arrow direction)
3. **Detail panels** — Configure card content (thinking, result tables/charts, outcome previews)
4. **Playback sequence** — Update `src/data/playbackSequence.ts` with the narrative order
5. **Placeholder positions** — Add rough `{ x, y }` entries in `src/data/positions.ts` (exact values don't matter yet)

At this point the demo runs but nodes may overlap or be misaligned.

### Phase 2: Position Nodes (Layout Editor)

Use the layout editor to arrange nodes spatially:

1. Press **L** in dev mode to toggle layout mode (no restart needed)
2. Drag nodes into position — snap grid aligns vertical centers automatically
3. Press **E** to export positions to clipboard
4. Paste the exported text to Claude Code and ask it to update `src/data/positions.ts`
5. Press **L** again to return to preview mode and verify
6. Repeat until satisfied

See [layout-editor.md](layout-editor.md) for full editor controls.

## Step Files

All demo content lives in `src/data/steps/`:

| File | Content |
|------|---------|
| `shared.ts` | Example: 8-node branching workflow (connect → explore → [analysis, quick-win, showcase]) |
| `index.ts` | Combines all steps into `demoGraph` |

When adding branching paths, create additional files (e.g., `pathA.ts`, `pathB.ts`) and import them in `index.ts`.

## Adding a New Step

Use **kebab-case** for step IDs (e.g., `data-review`, `send-alert`). IDs must be unique across the entire graph.

1. **Add the Step object** to the appropriate path file. Required fields: `id`, `type`, `label`, `description`, `next`, `cards`, `narrator`:

```ts
{
  id: "new-step",
  type: "reasoning",       // see Node Types below for all options
  label: "Analyze Trends",
  description: "The agent examines seasonal patterns.",
  next: ["next-step"],     // successor step IDs
  group: "analysis",       // references a key in src/data/groups.ts (optional)
  narrator: "The agent spots a seasonal pattern in the data.",
  cards: [
    { type: "thinking", text: "Let me check if there's a seasonal pattern..." },
    {
      type: "result",
      content: {
        type: "chart",
        chartType: "line",
        data: [
          { month: "Jan", demand: 1200 },
          { month: "Feb", demand: 1350 },
        ],
      },
    },
  ],
}
```

2. **Update the predecessor's `next` array** to point to your new step ID.

3. **Add a placeholder position** in `src/data/positions.ts`. Space nodes ~320px apart
   horizontally; branch vertically at ~160px intervals from the trunk:

```ts
"new-step": { x: 2580, y: 100 },
```

4. **Add the step to the playback sequence** in `src/data/playbackSequence.ts`.

5. **Use layout mode** (press **L**) to visually position the node.

## Node Types

All built-in node types with their visual style:

| Type | Purpose | Style | Component |
|------|---------|-------|-----------|
| `setup` | Initial connection / setup | Cool gray | BaseNode |
| `briefing` | Data review / orientation | Primary blue | BaseNode |
| `steering` | Path selection / branching | Primary blue | BaseNode |
| `focus` | Path-specific focus | Amber | BaseNode |
| `intelligence` | AI/ML query node | Purple | BaseNode |
| `reasoning` | Agent reasoning / analysis | Amber | BaseNode |
| `action` | Action / delivery | Green | BaseNode |
| `options` | Multiple choice options | Blue | BaseNode |
| `decision` | Decision checkpoint | Green | BaseNode |
| `notification` | Teams notification | Purple (Teams) | NotificationNode |
| `integration` | External system integration | Slate | IntegrationNode |
| `custom` | Custom extension (example) | Pink | CustomNode |

- **BaseNode types** render with icon + badge + label + description via theme lookup.
- **NotificationNode** has a Teams logo, and shows Pending/Processed status badges.
- **IntegrationNode** auto-detects system logos from the step label (SAP, Adobe, Salesforce, Jira).

All node styles are customizable via theme overrides in `App.tsx`.

## Icons

- **UI icons:** Use [Lucide](https://lucide.dev/) (`lucide-react`) — already a project dependency.
  Import any icon: `import { Brain, ChartBar, Zap } from "lucide-react";`
- **Company logos:** Use [Lobe Icons](https://lobehub.com/icons) (`@lobehub/icons`) for
  recognizable brand logos (Slack, Jira, Salesforce, etc.). Install with `npm i @lobehub/icons`.
- **Theme node icons:** The `nodeIcons` theme field accepts any `FC<{ className?: string }>` component,
  so both Lucide icons and Lobe Icons work directly.

## Card Types

Cards appear one by one in the floating overlay panel. Each card has a `type` that determines its renderer.

**Engine built-in** (always available):

| Type | Purpose | Required fields |
|------|---------|-----------------|
| `thinking` | "Agent is thinking..." shimmer text | `text: string` |
| `observation` | Displays panel content (stats, etc.) | `content: PanelContent`; optional `title`, `icon`, `height` |
| `result` | Table or chart with results | `content: PanelContent`; optional `title`, `icon`, `height` |
| `execution` | Tool call visualization | `calls: ToolCall[]`; optional `title`, `icon` |
| `outcome` | Outcome summary | `content: PanelContent`; optional `title`, `icon` |
| `priority` | Path-selection cards (for branching) | `priorities: PriorityItem[]` |

**Engine-exported** (register in `appCards` in `App.tsx`, import from `@blend/cinematic-engine`):

| Type | Purpose | Required fields |
|------|---------|-----------------|
| `teamsApproval` | Teams notification with approval animation | `channel`, `sender`, `title`, `body`; optional `toolCallName`, `toolCallDescription`, `footer` |

**Template examples** (in `src/components/overlay/`, modify freely):

| Type | Purpose | Required fields |
|------|---------|-----------------|
| `highlight` | Colored callout card | `title`, `message`, `color` (`"purple"\|"blue"\|"green"\|"amber"`) |

### PanelContent Types

Content objects used inside `observation`, `result`, and `outcome` cards:

**`table`** — Data table with column headers and rows:
```ts
{ type: "table", columns: ["Name", "Score"], rows: [{ Name: "Alice", Score: 95 }] }
```

**`chart`** — Recharts-compatible visualization:
```ts
{ type: "chart", chartType: "bar", data: [{ month: "Jan", value: 120 }, { month: "Feb", value: 180 }] }
```
`chartType`: `"bar"`, `"line"`, `"area"`, or `"scatter"`. Data keys become axes automatically.

**`stats`** — Key metrics with optional trends:
```ts
{ type: "stats", entries: [
  { label: "Active Users", value: "3.2K", trend: "up", trendValue: "+12%", status: "good" },
  { label: "Latency", value: "240ms", trend: "down", trendValue: "-15%", status: "warn", subtitle: "p99" },
] }
```
Required: `label`, `value`. Optional: `trend` (`"up"|"down"|"flat"`), `trendValue`, `status` (`"good"|"warn"|"critical"`), `subtitle`.

**`reasoning`** — Monospace reasoning text:
```ts
{ type: "reasoning", text: "Step 1: Check data integrity\nStep 2: Validate constraints" }
```

**`form`** — Read-only key-value form:
```ts
{ type: "form", fields: [{ label: "Status", value: "Active" }, { label: "Priority", value: "High" }] }
```

**`schema`** — ERD (Entity-Relationship Diagram) with interactive tables:
```ts
{ type: "schema", nodes: erdNodes, edgeDefs: erdEdgeDefs, defaultViewport: { x: 0, y: 0, zoom: 1 } }
```
See `src/data/schema.ts` for the full example defining `SchemaTable` and `ErdColumn` structures.

Add custom content types via `RendererRegistry` in `src/app/App.tsx`.

### Sub-type Field Reference

**`ToolCall`** (for `execution` cards): `id`, `name`, `description` (required); `result?: PanelContent` (optional inline result).

**`PriorityItem`** (for `priority` cards): `path`, `title`, `description` (required); `color?` (optional).

## Annotations

Annotations are lightweight text labels on the canvas that call out sections of the workflow.

Define them in `src/main.tsx`:

```ts
const annotations: Annotation[] = [
  { id: "ann-path-a", text: "Path A — Analysis", step: "a-entry", arrow: "down-right" },
];
```

| Field | Purpose |
|-------|---------|
| `id` | Unique ID (must also have a position in `annotationPositions`) |
| `text` | Label text displayed on canvas |
| `step` | Step ID this annotation references (controls reveal timing) |
| `arrow` | Direction: `"down-right"`, `"down-left"`, `"up-right"`, `"up-left"`, or `"none"` |

## Adjusting Timing

Two timing knobs per step:

| Property | Default | Effect |
|----------|---------|--------|
| `cardRevealDelay` | 800ms | Time between each card appearing |
| `postContentPause` | 3000ms | Time to wait after all cards before auto-advancing |

Both values are divided by the playback speed multiplier.

## Adding a New Path

1. Create `src/data/steps/pathX.ts` exporting a `Step[]` array.
2. Give each step a unique ID (e.g., `x-entry`, `x-analysis`).
3. Define the group in `src/data/groups.ts` and set `group: "your-group-id"` on every step.
4. Add the first step's ID to the branching node's `next` array.
5. Import and spread the new steps in `index.ts`.
6. Add placeholder positions for all new nodes in `positions.ts`.
7. Add the path to `playbackSequence.ts`.
8. Use layout mode (press **L**) to position all new nodes visually.

## Custom Extensions

The engine is designed to be extended. Three provider-based registries let you add custom
nodes, cards, and renderers without modifying the engine itself.

A working example of all three lives in the `showcase` step. See
`src/data/steps/shared.ts` (the step definition) and the files linked below.

### Custom Node

Create a custom node when BaseNode's theme-driven rendering doesn't fit your needs — e.g.,
you need a unique layout, interactive controls, or a non-standard shape.

1. Create a component accepting `NodeProps` from `@xyflow/react`.
2. Access `data` (cast to `WorkflowNodeData` or your own interface) for `label`, `isActive`,
   `isDimmed`, `isVisited`, `opacity`, `description`, etc.
3. Include `<Handle type="target" />` and `<Handle type="source" />` for edge connections.
4. Register the component in `src/components/workflow/nodes/nodeTypes.ts`.
5. Optionally add a `nodeLabels` and `nodeStyles` entry in your theme (`appTheme` in `App.tsx`).

**Reference:** `src/components/workflow/nodes/CustomNode.tsx`

### Custom Card

Create a custom card when the builtin card types (`thinking`, `observation`, `result`,
`execution`, `outcome`) don't cover your content — e.g., a callout, a quiz, or an interactive form.

1. Create a component accepting `CustomCardProps` from `@blend/cinematic-engine`.
2. `card` is a loose `{ type: string; [key: string]: unknown }` — read your fields directly.
3. **You must call `onComplete()`** to advance to the next card. Without it, the card stack
   stalls. For fire-and-forget cards, use `ContentCard`'s `onMount` prop.
4. Register the component in `src/app/App.tsx` via `CardRegistryProvider`.
5. Optionally add a `cardVariants` entry in your theme for styling.

**Reference:** `src/components/overlay/HighlightCard.tsx`

### Custom Renderer

Create a custom renderer when the builtin PanelContent types (`table`, `chart`, `stats`,
`schema`, `reasoning`, `form`) don't match your data — e.g., a big-number metric, a map,
or a custom visualization.

1. Create a component accepting `RendererProps` from `@blend/cinematic-engine`.
2. `content` is the `PanelContent` object — cast to your expected shape.
3. Register the component in `src/app/App.tsx` via `RendererRegistryProvider`.
4. Use your custom content type in step cards: `content: { type: "custom", ... }`.

**Reference:** `src/components/renderers/CustomRenderer.tsx`

## Playback Sequence

The playback sequence (`src/data/playbackSequence.ts`) defines the **narrative order**
independently of graph topology. The `next[]` arrays on steps define **graph edges** —
the visual connections on the canvas. The sequence defines what the audience sees and when.
Think of `next[]` as the map and `playbackSequence` as the tour route.

```ts
export const playbackSequence: PlaybackSequenceEntry[] = [
  "welcome",                                               // string shorthand: select + camera on this node
  { select: "discover", reveal: ["setup"] },               // reveal setup when discover activates
  { select: "a-entry", reveal: ["b-entry", "c-entry"] },   // fan-out: reveal parallel paths
  { camera: { fit: ["welcome", "deliver"] } },             // camera-only: zoom out, no node selected
];
```

Each entry controls three orthogonal concerns:
- **`select`** — which node is active (overlay, highlight, cards)
- **`reveal`** — additional nodes to make visible at this point
- **`camera`** — explicit viewport target (defaults to fitting the selected node)

## Camera Control

Camera is controlled entirely through the **playback sequence** — there is no per-step camera
field. By default, the camera follows the selected node. Override with `camera` on any entry:

```ts
// Fit specific nodes in viewport
{ camera: { fit: ["step-a", "step-b"] } }

// Manual viewport position
{ camera: { position: { x: 500, y: 300 }, zoom: 0.8 } }
```

**Finale pattern:** End your sequence with a camera-only entry:
```ts
{ camera: { fit: ["node-1", "node-2", /* ...all node IDs... */] } }
```

## Designing Playback Sequences

The sequence defines what the audience sees and when. It's independent of graph topology.

### Key principles

- **`next[]` is the map, `playbackSequence` is the tour route.** Graph edges define visual connections on the canvas. The sequence defines narrative playback order. They're independent.
- **`reveal` is additive and permanent.** Once a node is revealed, it stays visible for the rest of the presentation. Nodes not yet revealed are fully hidden (not dimmed).
- **`select` auto-reveals.** The selected node is always visible — no need to list it in `reveal`.

### Common patterns

| Pattern | Sequence entry |
|---------|---------------|
| Linear advance | `"step-id"` (string shorthand) |
| Branch fan-out | `{ select: "path-a-start", reveal: ["path-b-start", "path-c-start"] }` |
| Resume revealed branch | `"path-b-start"` (already visible, now gets activated) |
| Camera-only move | `{ camera: { fit: ["a", "b", "c"] } }` (no step selected) |
| Dramatic finale | `{ camera: { fit: [/* all IDs */] } }` |

### Auto-advance timing

During autoplay, after a step's cards are fully revealed:
1. Wait `postContentPause` ms (default 3000, divided by speed multiplier)
2. Advance to the next sequence entry
3. New step's cards appear one by one, spaced by `cardRevealDelay` ms (default 800)

Manual advance (ArrowRight / clicking) skips the pause immediately.

## Dev-Mode Tools

In dev mode, a shortcuts reference panel appears in the bottom-left corner showing all
available keyboard shortcuts. This panel is hidden in production builds.

### Layout Editor

Press **L** to toggle layout mode at runtime (no restart needed). See [layout-editor.md](layout-editor.md).

- **Drag step nodes** to reposition them (snap grid aligns centers)
- **Drag subflow groups** to move all children together
- **Resize subflow groups** via corner/edge handles
- **E** exports positions + group bounds to clipboard
- **Cmd/Ctrl+Z** to undo

### Playback Shortcuts

- **Space**: Toggle autoplay (play/pause)
- **ArrowRight**: Manual step forward (pauses autoplay)
- **ArrowLeft**: Go back to previous focused node
- **Home**: Reset to beginning
- **End**: Jump to end
- **Escape**: Close overlay panel

### ERD Export

When the detail panel is showing a step with schema content:
- **P**: Export ERD table positions + viewport to clipboard
