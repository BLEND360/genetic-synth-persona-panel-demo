import { beforeEach, describe, expect, it } from "vitest";
import { createEngineStore } from "../core/createStore";
import { getActiveGroup } from "../core/graphHelpers";
import type { StoreConfig } from "../core/storeTypes";
import type { Step } from "../types";

// ---------------------------------------------------------------------------
// Fixture: graph with groups for branch testing
//
//   root -> mid -> a-end (group: "A")
//              \-> b-end (group: "B")
// ---------------------------------------------------------------------------

function makeStep(id: string, next: string[], overrides?: Partial<Step>): Step {
	return {
		id,
		type: "step",
		label: id,
		description: "",
		next,
		cards: [{ type: "thinking", text: "test" }],
		narrator: "Narrator text",
		...overrides,
	};
}

function makeConfig(): StoreConfig {
	const graph: Record<string, Step> = {
		root: makeStep("root", ["mid"]),
		mid: makeStep("mid", ["a-end", "b-end"]),
		"a-end": makeStep("a-end", [], { group: "A" }),
		"b-end": makeStep("b-end", [], { group: "B" }),
	};
	return {
		graph,
		positions: {
			root: { x: 0, y: 0 },
			mid: { x: 200, y: 0 },
			"a-end": { x: 400, y: 0 },
			"b-end": { x: 400, y: 200 },
		},
		groups: {},
		pathTransitions: {},
	};
}

/**
 * Selectors are React hooks that call `useEngineStore(selector)`.
 * Rather than using renderHook (which needs React context), we test
 * the underlying selector logic directly via store state + the same
 * graph helpers the hooks use.
 */
describe("selector logic (via store state)", () => {
	let store: ReturnType<typeof createEngineStore>;

	beforeEach(() => {
		store = createEngineStore(makeConfig());
	});

	// --- useActiveStep equivalent ---

	describe("activeStep", () => {
		it("returns null when no step is active", () => {
			const { activeStepId, graph } = store.getState();
			const step = activeStepId ? (graph[activeStepId] ?? null) : null;
			expect(step).toBeNull();
		});

		it("returns the step when active", () => {
			store.getState().goToStep("root");
			const { activeStepId, graph } = store.getState();
			const step = activeStepId ? (graph[activeStepId] ?? null) : null;
			expect(step).not.toBeNull();
			expect(step?.id).toBe("root");
			expect(step?.label).toBe("root");
		});
	});

	// --- useOverlayStep equivalent ---

	describe("overlayStep", () => {
		it("returns null when overlay is closed", () => {
			store.getState().goToStep("root");
			store.getState().closeOverlay();
			const { overlayVisible, activeStepId } = store.getState();
			const id = overlayVisible ? activeStepId : null;
			expect(id).toBeNull();
		});

		it("returns step when overlay is visible", () => {
			store.getState().goToStep("root");
			store.getState().openOverlay();
			const { overlayVisible, activeStepId, graph } = store.getState();
			const id = overlayVisible ? activeStepId : null;
			const step = id ? (graph[id] ?? null) : null;
			expect(step?.id).toBe("root");
		});
	});

	// --- useActiveBranch equivalent ---

	describe("activeBranch", () => {
		it("returns undefined when no step is active", () => {
			const { activeStepId, graph } = store.getState();
			const branch = activeStepId ? getActiveGroup(graph, activeStepId) : undefined;
			expect(branch).toBeUndefined();
		});

		it("returns group name when active step has a group", () => {
			store.getState().goToStep("a-end");
			const { activeStepId, graph } = store.getState();
			const branch = activeStepId ? getActiveGroup(graph, activeStepId) : undefined;
			expect(branch).toBe("A");
		});

		it("returns undefined when step has no group", () => {
			store.getState().goToStep("root");
			const { activeStepId, graph } = store.getState();
			const branch = activeStepId ? getActiveGroup(graph, activeStepId) : undefined;
			expect(branch).toBeUndefined();
		});
	});

	// --- useIsStepActive equivalent ---

	describe("isStepActive", () => {
		it("returns true for active step", () => {
			store.getState().goToStep("mid");
			expect(store.getState().activeStepId === "mid").toBe(true);
		});

		it("returns false for inactive step", () => {
			store.getState().goToStep("mid");
			expect(store.getState().activeStepId === "root").toBe(false);
		});
	});

	// --- useVisitedStepIds equivalent ---

	describe("visitedStepIds", () => {
		it("starts empty", () => {
			expect(store.getState().visitedStepIds).toEqual([]);
		});

		it("accumulates visited step IDs", () => {
			store.getState().goToStep("root");
			store.getState().goToStep("mid");
			const visited = store.getState().visitedStepIds;
			expect(visited).toContain("root");
			expect(visited).toContain("mid");
		});
	});

	// --- useRevealedNodeIds equivalent ---

	describe("revealedNodeIds", () => {
		it("starts with root revealed", () => {
			expect(store.getState().revealedNodeIds).toContain("root");
		});

		it("reveals ancestors when jumping to a step", () => {
			store.getState().goToStep("a-end");
			const revealed = store.getState().revealedNodeIds;
			expect(revealed).toContain("root");
			expect(revealed).toContain("mid");
			expect(revealed).toContain("a-end");
		});
	});

	// --- usePlaybackControls equivalent ---

	describe("playback controls", () => {
		it("exposes play/pause/advanceToNext/goToStep/goToStart/goToEnd", () => {
			const state = store.getState();
			expect(typeof state.play).toBe("function");
			expect(typeof state.pause).toBe("function");
			expect(typeof state.advanceToNext).toBe("function");
			expect(typeof state.goToStep).toBe("function");
			expect(typeof state.goToStart).toBe("function");
			expect(typeof state.goToEnd).toBe("function");
			expect(state.playbackMode).toBe("idle");
		});

		it("play/pause cycle works", () => {
			store.getState().play();
			expect(store.getState().playbackMode).toBe("playing");
			store.getState().pause();
			expect(store.getState().playbackMode).toBe("paused");
		});
	});
});
