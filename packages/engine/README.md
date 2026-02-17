# @blend/cinematic-engine

> **Upstream-managed package.** Do not edit files in this directory. This engine is maintained
> in the template repository and updated via `git merge upstream/main`. All customization
> goes through the public API: `StoreConfig`, registries, and theme. If you find a bug or
> need a new feature, report it upstream — do not patch locally.

A cinematic presentation engine built on React, ReactFlow, and Zustand. Define step-based
narratives as a graph, and the engine handles playback, camera movement, card reveals,
and theme-driven styling.

## Quick Start

```tsx
import { CinematicCanvas, definePresentation } from "@blend/cinematic-engine";
import { ReactFlowProvider } from "@xyflow/react";

const config = definePresentation({
  graph: { /* step graph */ },
  positions: { /* node positions */ },
  groups: { /* group bounds */ },
  pathTransitions: { /* group -> pivot step mapping */ },
});

function App() {
  return (
    <ReactFlowProvider>
      <div style={{ width: "100vw", height: "100vh" }}>
        <CinematicCanvas
          config={config}
          nodeTypes={myNodeTypes}
          edgeTypes={myEdgeTypes}
        />
      </div>
    </ReactFlowProvider>
  );
}
```

> `CinematicCanvas` does **not** include `ReactFlowProvider` — wrap it yourself
> so you control the provider boundary (e.g., if you have other ReactFlow
> instances like an ERD viewer).

## Configuration

`StoreConfig` fields:

| Field | Type | Description |
|-------|------|-------------|
| `graph` | `Record<string, Step>` | Step graph — each step has `id`, `type`, `label`, `cards`, `next`, `narrator` |
| `positions` | `Record<string, {x, y}>` | Absolute pixel positions for each node |
| `groups` | `Record<string, {x, y, width, height}>` | Bounding rectangles for group labels |
| `pathTransitions` | `Record<string, string>` | Maps group name to pivot step ID for path branching |
| `isPivotStep` | `(step: Step) => boolean` | Optional predicate for pivot detection (default: `step.type === "pivot"`) |
| `layoutMode` | `boolean` | Enable layout editing mode — drag nodes, export positions (default: `false`) |

## Theming

Override the default theme by passing a partial `EngineTheme`:

```tsx
<CinematicCanvas
  config={config}
  nodeTypes={nodeTypes}
  edgeTypes={edgeTypes}
  theme={{
    nodeStyles: {
      custom: {
        border: "border-purple-400",
        bg: "bg-purple-50",
        badge: "bg-purple-100 text-purple-800",
        iconColor: "text-purple-600",
        glowColor: "rgba(147,51,234,0.4)",
        glowAlpha: "rgba(147,51,234,0.2)",
      },
    },
    nodeLabels: { custom: "My Type" },
    narrator: {
      gradient: "linear-gradient(135deg, #1e3a5f, #2d4a7a, #1e3a5f)",
      iconGradient: "from-blue-400 to-blue-600",
      iconShadow: "shadow-lg shadow-blue-500/30",
    },
  }}
/>
```

Or use the provider directly for escape-hatch scenarios:

```tsx
import { EngineThemeProvider, defaultTheme } from "@blend/cinematic-engine";

const myTheme = { ...defaultTheme, nodeLabels: { ...defaultTheme.nodeLabels, custom: "Custom" } };

<EngineThemeProvider value={myTheme}>
  {/* engine components read from context */}
</EngineThemeProvider>
```

## Custom Cards & Renderers

The engine has two extension points for custom content:

- **Card registry** — controls the card shell (the outer frame, title, icon).
  Matched by `card.type` before the builtin switch.
- **Renderer registry** — controls content rendering inside cards (tables,
  charts, custom visualizations). Matched by `content.type`.

```tsx
import type { CardRegistry, RendererRegistry, CustomCardProps } from "@blend/cinematic-engine";

// Card-level customization (the card shell)
function MyQueryCard({ card, onComplete }: CustomCardProps) {
  // card is { type: string; [key: string]: unknown }
  const title = (card.title as string) ?? "Query";
  return <div>{title}<button onClick={onComplete}>Done</button></div>;
}

const cards: CardRegistry = { query: MyQueryCard };

// Renderer-level customization (the content inside cards)
const renderers: RendererRegistry = {
  myType: ({ content }) => <pre>{JSON.stringify(content)}</pre>,
};

<CinematicCanvas config={config} cards={cards} renderers={renderers} ... />
```

## CSS Variables

The engine's components reference CSS custom properties for colors. Define these
in your app's CSS. A defaults file is included in the package source at
`packages/engine/src/theme/defaults.css` — copy the values you need:

| Variable | Default | Description |
|----------|---------|-------------|
| `--color-accent` | `#053057` | Focus ring, highlights |
| `--color-border` | `#e5e7eb` | Default border color |
| `--color-node-setup` | `#314550` | Setup step border/glow |
| `--color-node-briefing` | `#053057` | Briefing step border/glow |
| `--color-node-intelligence` | `#7c3aed` | Intelligence step border/glow |
| `--color-node-reasoning` | `#d97706` | Reasoning step border/glow |
| `--color-node-action` | `#059669` | Action step border/glow |
| `--color-engine-neon` | `#00eded` | Narrator icon, card borders |
| `--color-engine-primary` | `#053057` | Primary dark blue |
| `--color-engine-light` | `#a2f3f3` | Light accent |
| `--color-engine-cool-gray` | `#314550` | Cool gray |
| `--color-engine-teal` | `#0d9488` | Action card accent |
| `--color-engine-amber` | `#d97706` | Amber accent |
| `--color-engine-coral` | `#e8614d` | Coral accent |
| `--color-accent-light` | `#0a4a80` | Light accent variant |
| `--color-panel-bg` | `#f9fafb` | Panel background |

The engine also uses two keyframe animations: `narrator-shimmer` and
`marchingAnts`. See `defaults.css` for their definitions.

## Power-user API

For full control, import individual components instead of `CinematicCanvas`:

```tsx
import {
  WorkflowCanvas,
  NarratorBubble,
  DetailPanel,
  usePlaybackEngine,
  initStore,
  useEngineStore,       // singleton proxy (call initStore first)
  EngineThemeProvider,
  CardRegistryProvider,
  RendererRegistryProvider,
} from "@blend/cinematic-engine";
```

**Store initialization:** Call `initStore(config)` once before rendering.
All engine components read from the singleton store via `useEngineStore`.

> **Note:** `useDemoStore` is a deprecated alias for `useEngineStore`. Use
> `useEngineStore` in new code — `useDemoStore` will be removed in a future version.

## Step Interface

Each step in the graph has this shape:

```typescript
interface Step {
  id: string;
  type: string;         // e.g., "setup", "briefing", "reasoning", "action"
  label: string;        // Display label on the canvas node
  description: string;  // Optional short text below the label
  next: string[];       // Successor step IDs (edges in the DAG)
  cards: CardConfig[];  // Content cards shown in the overlay panel
  narrator: string;     // Narrator bubble text for this step
  group?: string;       // Group name for path branching
  postContentPause?: number;  // ms to wait after cards before auto-advance (default: 3000)
  cardRevealDelay?: number;   // ms between revealing successive cards (default: 800)
  panelWidth?: number;  // Custom overlay panel width in px
}
```

See the package's `index.ts` for the complete export list.
