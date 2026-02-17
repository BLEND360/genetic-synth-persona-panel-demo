# Architecture

This document describes the application's module structure, data flow, and key patterns.

## Three Pillars

The codebase is organized around three conceptual pillars:

| Pillar | Code | Data | Metaphor | Responsibility |
|--------|------|------|----------|----------------|
| **Layout** | `packages/engine/src/layout/` | `src/data/positions.ts` | "the world" | Node/edge resolution, layout mode — no time dimension |
| **Camera** | `packages/engine/src/camera/` | — | "the lens" | Viewport mechanics, animation time (follow active node) |
| **Playback** | `packages/engine/src/playback/` | `src/data/steps/`, `src/data/groups.ts` | "the director" | What's revealed, where camera points, narrative time |

Pillar relationships:
- **Playback → Layout**: "reveal these nodes" (filters the scene)
- **Playback → Camera**: "look here" (camera targets per sequence entry)
- **Camera** reads Layout positions (read-only, no direct coupling otherwise)

### Why three pillars?

The engine has three independent concerns that change for different reasons:

1. **Layout** answers "where is everything?" — pure spatial data, no concept of time. Positions are hand-tuned and static. If you rearrange nodes, only Layout changes.

2. **Camera** answers "what are we looking at?" — viewport position, zoom, and animation timing. It operates in *animation time* (durations, eases, delays). If you change how the camera follows nodes, only Camera changes.

3. **Playback** answers "what's happening in the story?" — which step is active, what's revealed, auto-advance timing. It operates in *narrative time* (step progression, card reveals, content pauses). If you change the pacing or reveal order, only Playback changes.

The key insight is the **two kinds of time**: Camera has animation time (how smoothly something moves on screen), Playback has narrative time (when story beats happen). Layout has no time dimension at all. Separating these prevents changes in one dimension from rippling into others.

### Where does each piece live?

| Decision | Rationale |
|----------|-----------|
| **Store stays in `engine/`** | It's the junction of all pillars — it shouldn't live inside any one pillar. `engine/` is a thin hub, not a pillar. |
| **`useSceneState` in Playback** | Deciding "what's revealed and how it looks" is the director's job. |
| **`useDevLayoutExport` lives in `engine/layout/`** | It's a dev tool tied to ReactFlow context, but used by all engine consumers — so it lives in the engine and is called automatically by `CinematicCanvas`. |
| **Content data stays in `src/data/`** | Steps, groups, positions, bounds, playback sequence — all presentation config lives under `data/`. |
| **Cross-pillar imports are type-only** | Pillars share type contracts but never call each other's functions at runtime. The store is the only runtime integration point. |
| **`packages/engine/` is upstream-managed** | The engine is maintained in the template repository and pulled via `git merge upstream/main`. Never edit engine files directly. |

## Module Map

```
packages/engine/src/          # Cinematic engine (upstream-managed, never edit)
  core/                       # Zustand store factory + graph helpers
  layout/                     # resolveLayout, layout mode, useDevLayoutExport
  camera/                     # Viewport controller, follow-active-node
  playback/                   # Playback engine, scene state, selectors, keyboard shortcuts
  components/
    canvas/                   # WorkflowCanvas, BaseNode, NotificationNode, IntegrationNode, etc.
    overlay/                  # DetailPanel, CardStack, TeamsApprovalCard, ExecutionCard
    chrome/                   # NarratorBubble, PlaybackControls, DevShortcuts, LayoutToast
    renderers/                # ChartRenderer, FormRenderer, ErdRenderer, etc.
  CinematicCanvas.tsx         # All-in-one facade (providers, shortcuts, dev tools)
  theme/                      # Default theme, icons (BellIcon, PlugIcon, etc.), context
  types.ts                    # Step, CardConfig, Group, PanelContent

src/                          # App-specific content and customizations
  main.tsx                    # Bootstrap: definePresentation + initStore + render
  app/
    App.tsx                   # App shell — MainLayout + CinematicCanvas
  data/
    steps/                    # Step graph — your demo's content
    groups.ts                 # Central group definitions (semantic only)
    positions.ts              # Absolute {x,y} for every node + groupBounds (spatial)
    playbackSequence.ts       # Explicit playback order
  components/
    workflow/nodes/
      nodeTypes.ts            # Maps step type → component (most use BaseNode)
      CustomNode.tsx          # Example custom node component
    overlay/
      HighlightCard.tsx       # Example custom card component
    renderers/
      CustomRenderer.tsx      # Example custom content renderer
      erd/erdLayout.ts        # ERD schema data for setup step
    layout/
      MainLayout.tsx          # Header + content shell
      Header.tsx              # Top bar with logo
    dev/
      DevToolbar.tsx          # Dev-only toolbar component
```

## Data Flow

```
Step graph (data/steps/)
       |
       v
Zustand store (engine/core/)   <--- playbackEngine auto-advances
       |                              useKeyboardShortcuts dispatches actions
       v
useSceneState (derives nodes/edges for ReactFlow)
       |
       v
WorkflowCanvas (ReactFlow renders nodes + edges)
       |
       v
useViewportController (refit camera to active branch)
       |
       v
DetailPanel + CardStack (floating panel streams step content)
```

### What triggers what

1. **User clicks Play** → `store.play()` sets `playbackMode: "playing"`
2. **playbackEngine** subscribes to store; when `cardsRevealed` becomes true, it waits `postContentPause` ms then calls `advanceToNext()`
3. **advanceToNext** follows the playback sequence (or graph edges) and reveals the next step
4. **useSceneState** recomputes ReactFlow nodes/edges from `revealedNodeIds` and `activeStepId`
5. **useViewportController** pans the camera to keep the active branch in view
6. **DetailPanel** reads the active step's `cards` and streams them through `CardStack`

## Step Graph Model

Each step declares its successors via `next: string[]`. The graph can be linear or branching.

Steps optionally belong to a **group** via an ID key (e.g., `group: "analysis"`). Groups are
defined centrally in `src/data/groups.ts` and can be used to organize branching paths. Group
visual bounds are stored in `src/data/positions.ts`.

## Store Architecture

The Zustand store has two slices:

**PlaybackSlice** — tracks narrative time:
- `activeStepId`, `visitedStepIds`, `revealedNodeIds`
- `playbackMode` ("idle" | "playing" | "paused"), `speed`, `cardsRevealed`, `isRevisit`
- Actions: `play`, `pause`, `advanceToNext`, `goToPrev`, `goToStep`, `goToStart`, `goToEnd`, `markCardsRevealed`

**CameraSlice** — tracks overlay state:
- `overlayAnchor`, `overlayVisible`
- Actions: `setOverlayAnchor`, `openOverlay`, `closeOverlay`

## Layout System

Node positions are stored as absolute `{x, y}` coordinates in `src/data/positions.ts`. The
`resolveLayout` module combines positions, groups, and bounds with the step graph to produce
ReactFlow nodes and edges.

Layout mode can be activated two ways:
- **Runtime toggle:** Press **L** in dev mode (no restart needed, toggles instantly)
- **Environment variable:** `VITE_LAYOUT_MODE=true npm run dev` (starts in layout mode)

In layout mode, nodes are draggable. Press **E** to export updated positions to the clipboard.
Paste directly into `src/data/positions.ts`.

## Card Streaming

Each step defines a `cards: CardConfig[]` array. When a step becomes active, `CardStack`
reveals cards one at a time with a configurable delay (`cardRevealDelay`, default 800ms).
After all cards are revealed, `markCardsRevealed()` signals the playback engine to start
the post-content pause timer.

Card types: `thinking`, `observation`, `result`, `execution`, `outcome`, `priority`,
`teamsApproval` — plus custom types registered via `CardRegistryProvider`.
