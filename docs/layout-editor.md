# Layout Editor

A visual tool for repositioning nodes and adjusting group bounds in the demo's workflow canvas.

The layout editor is **purely spatial** — it adjusts positions and bounds. Group semantics
(definitions, step assignments) are managed in source code, not the editor.

## When to Use

Use the layout editor after Claude Code has generated content (steps, cards, annotations,
playback sequence). The editor handles the visual arrangement that requires human judgement:
spacing, alignment, and overall flow aesthetics.

## Activation

Press **L** in dev mode to toggle layout mode at runtime — no restart needed. Press **L**
again to return to preview mode. The shortcuts panel in the bottom-left corner shows which
mode is currently active.

Alternatively, start directly in layout mode via environment variable:

```bash
VITE_LAYOUT_MODE=true npm run dev
```

Layout mode disables playback, narration, and overlays so you can focus on spatial arrangement.
A crosshair grid background appears to aid alignment.

## Interactions

| Action | How |
|--------|-----|
| **Drag a step node** | Left-click and drag (snaps to grid by center) |
| **Drag a subflow group** | Left-click the group background and drag (moves all children) |
| **Resize a subflow group** | Click a group to select it, then drag the corner/edge handles |
| **Box-select multiple nodes** | Left-click drag on empty canvas area |
| **Pan the canvas** | Middle-click or right-click drag |
| **Undo** | **Cmd/Ctrl+Z** |
| **Export layout** | **E** — copies to clipboard + logs to console |
| **Toggle mode** | **L** — switch between layout and preview mode |

## Snap Grid

The editor uses a 16px snap grid. When dragging nodes, the **vertical center** of each node
snaps to the nearest grid line. This ensures that nodes of different heights (compact vs
regular) maintain center-aligned edges — producing straight horizontal connection lines.

The snap uses the actual measured DOM height of each node, not estimated constants, so it
works correctly regardless of content length or node type.

## Export Workflow

1. Arrange nodes and groups visually in the editor
2. Press **E** — a toast confirms the export
3. Paste the clipboard content to Claude Code
4. Claude Code replaces the three exports (`nodePositions`, `annotationPositions`, `groupBounds`)
   in `src/data/positions.ts` with the pasted data, then runs Biome format
5. Press **L** to return to preview mode and verify
6. Repeat until satisfied

## Positions File Format

Positions are stored as **top-left** coordinates — exactly what ReactFlow uses internally.
No coordinate conversion happens between the stored values and rendering.

The export produces up to three declarations:

```ts
// Top-left position for every step node
export const nodePositions: Record<string, { x: number; y: number }> = {
  setup: { x: 352, y: 600 },
  briefing: { x: 736, y: 392 },
  // ...
};

// Top-left position for every annotation
export const annotationPositions: Record<string, { x: number; y: number }> = {
  "ann-path-a": { x: 1104, y: 25 },
  // ...
};

// Group visual bounds (only present if groups exist on canvas)
export const groupBounds: Record<string, { x: number; y: number; width: number; height: number }> = {
  "analysis": { x: 1120, y: -110, width: 2260, height: 230 },
  // ...
};
```

When `groupBounds` is empty (`{}`), group bounds are auto-computed from their children at runtime.

## Tips

- The snap grid aligns node **vertical centers**, not top edges. Nodes of different heights
  will have different `y` values in `positions.ts` but visually aligned centers.
- After pasting, always run Biome to fix formatting: `npx @biomejs/biome check --write src/data/positions.ts`
- Group resize handles only appear when the group is selected (click it first)
- Edges in layout mode use accent coloring (matching the normal "visited" appearance) for visibility
- Undo (Cmd/Ctrl+Z) restores previous positions after drags
- To add or remove groups, edit `src/data/groups.ts` and step definitions directly
- To assign steps to groups, set `group: "groupId"` on the step definition in `src/data/steps/`
