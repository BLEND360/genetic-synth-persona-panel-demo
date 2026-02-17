import { beforeEach, describe, expect, it } from "vitest";
import type { Step } from "../types";
import { createEngineStore } from "./createStore";
import type { StoreConfig } from "./storeTypes";

// ---------------------------------------------------------------------------
// Fixture: 3-step linear graph + 1 branch
//
//   root -> mid -> end
//             \-> branch_end (group: "B")
// ---------------------------------------------------------------------------

function makeConfig(): StoreConfig {
	const graph: Record<string, Step> = {
		root: { id: "root", type: "step", label: "Root", description: "", next: ["mid"], cards: [], narrator: "" },
		mid: {
			id: "mid",
			type: "step",
			label: "Mid",
			description: "",
			next: ["end", "branch_end"],
			cards: [],
			narrator: "",
		},
		end: {
			id: "end",
			type: "step",
			label: "End",
			description: "",
			next: [],
			group: "A",
			cards: [],
			narrator: "",
		},
		branch_end: {
			id: "branch_end",
			type: "step",
			label: "Branch End",
			description: "",
			next: [],
			group: "B",
			cards: [],
			narrator: "",
		},
	};

	return {
		graph,
		positions: {
			root: { x: 0, y: 0 },
			mid: { x: 200, y: 0 },
			end: { x: 400, y: 0 },
			branch_end: { x: 400, y: 200 },
		},
		groups: {},
		pathTransitions: {},
	};
}

describe("createEngineStore", () => {
	let store: ReturnType<typeof createEngineStore>;

	beforeEach(() => {
		store = createEngineStore(makeConfig());
	});

	// --- Initial state ---

	it("creates store with correct initial state", () => {
		const state = store.getState();
		expect(state.activeStepId).toBeNull();
		expect(state.playbackMode).toBe("idle");
		expect(state.speed).toBe(1);
		expect(state.cardsRevealed).toBe(false);
		expect(state.visitedStepIds).toEqual([]);
		expect(state.revealedNodeIds).toContain("root");
		expect(state.seqCursor).toBeNull();
		expect(state.cameraTarget).toBeNull();
	});

	it("injects graph and positions into state", () => {
		const state = store.getState();
		expect(state.graph).toHaveProperty("root");
		expect(state.positions).toHaveProperty("root");
	});

	// --- goToStep ---

	it("goToStep updates activeStepId and adds to revealed", () => {
		store.getState().goToStep("mid");
		const state = store.getState();
		expect(state.activeStepId).toBe("mid");
		expect(state.revealedNodeIds).toContain("mid");
		expect(state.revealedNodeIds).toContain("root");
		expect(state.visitedStepIds).toContain("mid");
	});

	it("goToStep ignores non-existent step", () => {
		store.getState().goToStep("nonexistent");
		expect(store.getState().activeStepId).toBeNull();
	});

	it("goToStep preserves playing mode", () => {
		store.getState().play();
		store.getState().goToStep("mid");
		expect(store.getState().playbackMode).toBe("playing");
	});

	it("goToStep stays paused when not playing", () => {
		store.getState().goToStep("mid");
		expect(store.getState().playbackMode).toBe("paused");
	});

	// --- advanceToNext ---

	it("advanceToNext starts at root when activeStepId is null", () => {
		store.getState().advanceToNext();
		expect(store.getState().activeStepId).toBe("root");
	});

	it("advanceToNext follows first successor", () => {
		store.getState().goToStep("root");
		store.getState().advanceToNext();
		expect(store.getState().activeStepId).toBe("mid");
	});

	it("advanceToNext reveals sibling branches", () => {
		store.getState().goToStep("root");
		store.getState().advanceToNext(); // root -> mid
		store.getState().advanceToNext(); // mid -> end (reveals branch_end too)
		const state = store.getState();
		expect(state.activeStepId).toBe("end");
		expect(state.revealedNodeIds).toContain("branch_end");
	});

	it("advanceToNext at terminal explores unexplored sibling", () => {
		store.getState().goToStep("root");
		store.getState().advanceToNext(); // -> mid
		store.getState().advanceToNext(); // -> end
		store.getState().advanceToNext(); // -> branch_end (sibling)
		expect(store.getState().activeStepId).toBe("branch_end");
	});

	it("advanceToNext walks up parent chain to find deep sibling branch", () => {
		// Graph: branch_point -> a1 -> a2 -> a3 (terminal)
		//                     -> b1 -> b2 (terminal)
		const graph: Record<string, Step> = {
			root: {
				id: "root",
				type: "step",
				label: "Root",
				description: "",
				next: ["branch_point"],
				cards: [],
				narrator: "",
			},
			branch_point: {
				id: "branch_point",
				type: "step",
				label: "BP",
				description: "",
				next: ["a1", "b1"],
				cards: [],
				narrator: "",
			},
			a1: { id: "a1", type: "step", label: "A1", description: "", next: ["a2"], cards: [], narrator: "" },
			a2: { id: "a2", type: "step", label: "A2", description: "", next: ["a3"], cards: [], narrator: "" },
			a3: { id: "a3", type: "step", label: "A3", description: "", next: [], cards: [], narrator: "" },
			b1: { id: "b1", type: "step", label: "B1", description: "", next: ["b2"], cards: [], narrator: "" },
			b2: { id: "b2", type: "step", label: "B2", description: "", next: [], cards: [], narrator: "" },
		};
		const deepStore = createEngineStore({
			graph,
			positions: {
				root: { x: 0, y: 0 },
				branch_point: { x: 100, y: 0 },
				a1: { x: 200, y: 0 },
				a2: { x: 300, y: 0 },
				a3: { x: 400, y: 0 },
				b1: { x: 200, y: 100 },
				b2: { x: 300, y: 100 },
			},
			groups: {},
			pathTransitions: {},
		});
		deepStore.getState().goToStep("root");
		deepStore.getState().advanceToNext(); // -> branch_point
		deepStore.getState().advanceToNext(); // -> a1
		deepStore.getState().advanceToNext(); // -> a2
		deepStore.getState().advanceToNext(); // -> a3 (terminal)
		expect(deepStore.getState().activeStepId).toBe("a3");
		deepStore.getState().advanceToNext(); // should walk up to branch_point and find b1
		expect(deepStore.getState().activeStepId).toBe("b1");
	});

	// --- play / pause ---

	it("play starts playback from root", () => {
		store.getState().play();
		const state = store.getState();
		expect(state.playbackMode).toBe("playing");
		expect(state.activeStepId).toBe("root");
	});

	it("pause sets playbackMode to paused", () => {
		store.getState().play();
		store.getState().pause();
		expect(store.getState().playbackMode).toBe("paused");
	});

	it("play resumes from current position when paused", () => {
		store.getState().play();
		store.getState().advanceToNext(); // root -> mid
		store.getState().pause();
		store.getState().play();
		expect(store.getState().activeStepId).toBe("mid");
		expect(store.getState().playbackMode).toBe("playing");
	});

	// --- setSpeed ---

	it("setSpeed updates speed", () => {
		store.getState().setSpeed(2);
		expect(store.getState().speed).toBe(2);
	});

	it("setSpeed to 4x", () => {
		store.getState().setSpeed(4);
		expect(store.getState().speed).toBe(4);
	});

	// --- markCardsRevealed ---

	it("markCardsRevealed sets flag", () => {
		expect(store.getState().cardsRevealed).toBe(false);
		store.getState().markCardsRevealed();
		expect(store.getState().cardsRevealed).toBe(true);
	});

	// --- goToStart ---

	it("goToStart resets to initial state", () => {
		store.getState().play();
		store.getState().advanceToNext();
		store.getState().goToStart();
		const state = store.getState();
		expect(state.activeStepId).toBeNull();
		expect(state.playbackMode).toBe("idle");
		expect(state.visitedStepIds).toEqual([]);
	});

	// --- goToEnd ---

	it("goToEnd reveals all steps and jumps to terminal", () => {
		store.getState().goToEnd();
		const state = store.getState();
		expect(state.playbackMode).toBe("paused");
		expect(state.cardsRevealed).toBe(true);
		expect(state.visitedStepIds).toContain("root");
		expect(state.visitedStepIds).toContain("mid");
		// Should have visited some terminal
		expect(state.activeStepId).not.toBeNull();
	});

	// --- goToPrev ---

	it("goToPrev navigates to parent", () => {
		store.getState().goToStep("mid");
		store.getState().goToPrev();
		expect(store.getState().activeStepId).toBe("root");
	});

	it("goToPrev does nothing at root", () => {
		store.getState().goToStep("root");
		store.getState().goToPrev();
		// root has no parent, stays at root
		expect(store.getState().activeStepId).toBe("root");
	});

	// --- focusGroup ---

	it("focusGroup sets focusedGroup", () => {
		store.getState().focusGroup("A");
		expect(store.getState().focusedGroup).toBe("A");
	});

	// --- Revisit detection ---

	it("goToStep marks isRevisit on second visit", () => {
		store.getState().goToStep("mid");
		expect(store.getState().isRevisit).toBe(false);
		store.getState().goToStep("root");
		store.getState().goToStep("mid");
		expect(store.getState().isRevisit).toBe(true);
		expect(store.getState().cardsRevealed).toBe(true);
	});

	// --- Camera slice ---

	it("setOverlayAnchor updates anchor", () => {
		store.getState().setOverlayAnchor({ x: 100, y: 200 });
		expect(store.getState().overlayAnchor).toEqual({ x: 100, y: 200 });
	});

	it("openOverlay / closeOverlay toggles visibility", () => {
		store.getState().openOverlay();
		expect(store.getState().overlayVisible).toBe(true);
		store.getState().closeOverlay();
		expect(store.getState().overlayVisible).toBe(false);
	});

	// --- initialStepId ---

	describe("initialStepId", () => {
		it("play starts from initialStepId instead of root", () => {
			const config = makeConfig();
			const s = createEngineStore({ ...config, initialStepId: "mid" });
			s.getState().play();
			expect(s.getState().activeStepId).toBe("mid");
			expect(s.getState().playbackMode).toBe("playing");
		});

		it("advanceToNext starts from initialStepId when activeStepId is null", () => {
			const config = makeConfig();
			const s = createEngineStore({ ...config, initialStepId: "mid" });
			s.getState().advanceToNext();
			expect(s.getState().activeStepId).toBe("mid");
		});

		it("defaults to root when initialStepId is not provided", () => {
			const config = makeConfig();
			const s = createEngineStore(config);
			s.getState().play();
			expect(s.getState().activeStepId).toBe("root");
		});

		it("goToStart resets to idle and play restarts from initialStepId", () => {
			const config = makeConfig();
			const s = createEngineStore({ ...config, initialStepId: "mid" });
			s.getState().play();
			s.getState().advanceToNext(); // mid -> end
			s.getState().goToStart();
			expect(s.getState().activeStepId).toBeNull();
			expect(s.getState().playbackMode).toBe("idle");
			// Play again — should start from initialStepId, not root
			s.getState().play();
			expect(s.getState().activeStepId).toBe("mid");
		});
	});

	// --- playbackSequence ---

	describe("playbackSequence", () => {
		function makeSequenceConfig(): StoreConfig {
			// Graph: root -> a -> b (topology edges for visual only)
			//               \-> c
			// Sequence defines a different playback order: a -> c -> b
			const graph: Record<string, Step> = {
				root: { id: "root", type: "step", label: "Root", description: "", next: ["a"], cards: [], narrator: "" },
				a: {
					id: "a",
					type: "step",
					label: "A",
					description: "",
					next: ["b", "c"],
					cards: [],
					narrator: "",
				},
				b: { id: "b", type: "step", label: "B", description: "", next: [], cards: [], narrator: "" },
				c: { id: "c", type: "step", label: "C", description: "", next: [], cards: [], narrator: "" },
				extra: { id: "extra", type: "step", label: "Extra", description: "", next: [], cards: [], narrator: "" },
			};
			return {
				graph,
				positions: {
					root: { x: 0, y: 0 },
					a: { x: 100, y: 0 },
					b: { x: 200, y: 0 },
					c: { x: 200, y: 100 },
					extra: { x: 300, y: 0 },
				},
				groups: {},
				pathTransitions: {},
				playbackSequence: ["a", { select: "c", reveal: ["root", "b"] }, "b"],
			};
		}

		it("play starts from sequence[0], not graph root", () => {
			const s = createEngineStore(makeSequenceConfig());
			s.getState().play();
			expect(s.getState().activeStepId).toBe("a");
			expect(s.getState().playbackMode).toBe("playing");
			expect(s.getState().seqCursor).toBe(0);
			expect(s.getState().cameraTarget).toEqual({ fit: ["a"] });
		});

		it("advanceToNext follows sequence order, not topology", () => {
			const s = createEngineStore(makeSequenceConfig());
			s.getState().play();
			s.getState().advanceToNext(); // a -> c (sequence), not a -> b (topology)
			expect(s.getState().activeStepId).toBe("c");
			expect(s.getState().seqCursor).toBe(1);
			expect(s.getState().cameraTarget).toEqual({ fit: ["c"] });
		});

		it("alsoReveal reveals additional nodes at sequence entry", () => {
			const s = createEngineStore(makeSequenceConfig());
			s.getState().play(); // a
			s.getState().advanceToNext(); // -> c (reveals root, b)
			const state = s.getState();
			expect(state.activeStepId).toBe("c");
			expect(state.revealedNodeIds).toContain("root");
			expect(state.revealedNodeIds).toContain("b");
			expect(state.revealedNodeIds).toContain("c");
		});

		it("advanceToNext continues to next sequence entry after alsoReveal step", () => {
			const s = createEngineStore(makeSequenceConfig());
			s.getState().play(); // a
			s.getState().advanceToNext(); // -> c
			s.getState().advanceToNext(); // -> b
			expect(s.getState().activeStepId).toBe("b");
		});

		it("advanceToNext pauses at end of sequence", () => {
			const s = createEngineStore(makeSequenceConfig());
			s.getState().play(); // a
			s.getState().advanceToNext(); // -> c
			s.getState().advanceToNext(); // -> b (last)
			s.getState().advanceToNext(); // end of sequence
			expect(s.getState().playbackMode).toBe("paused");
			expect(s.getState().activeStepId).toBe("b"); // stays at last
		});

		it("goToPrev follows sequence backwards", () => {
			const s = createEngineStore(makeSequenceConfig());
			s.getState().play(); // a
			s.getState().advanceToNext(); // -> c
			s.getState().advanceToNext(); // -> b
			s.getState().goToPrev(); // -> c
			expect(s.getState().activeStepId).toBe("c");
			s.getState().goToPrev(); // -> a
			expect(s.getState().activeStepId).toBe("a");
		});

		it("goToPrev does nothing at sequence start", () => {
			const s = createEngineStore(makeSequenceConfig());
			s.getState().play(); // a
			s.getState().goToPrev(); // can't go before a
			expect(s.getState().activeStepId).toBe("a");
		});

		it("goToPrev returns to previous focus after goToStep jump", () => {
			// Sequence: ["a", { select: "c", reveal: ["root", "b"] }, "b"]
			const s = createEngineStore(makeSequenceConfig());
			s.getState().play(); // a (cursor=0)
			s.getState().advanceToNext(); // c (cursor=1)
			expect(s.getState().activeStepId).toBe("c");

			// Jump to b via goToStep (cursor jumps to 2)
			s.getState().goToStep("b");
			expect(s.getState().activeStepId).toBe("b");
			expect(s.getState().seqCursor).toBe(2);

			// ArrowLeft should go back to c (where we were before the jump), not seq[1]
			s.getState().goToPrev();
			expect(s.getState().activeStepId).toBe("c");
			expect(s.getState().seqCursor).toBe(1);

			// ArrowLeft again goes back to a
			s.getState().goToPrev();
			expect(s.getState().activeStepId).toBe("a");
			expect(s.getState().seqCursor).toBe(0);

			// ArrowLeft at start does nothing
			s.getState().goToPrev();
			expect(s.getState().activeStepId).toBe("a");
		});

		it("goToEnd reveals all sequence entries and jumps to last", () => {
			const s = createEngineStore(makeSequenceConfig());
			s.getState().goToEnd();
			const state = s.getState();
			expect(state.activeStepId).toBe("b");
			expect(state.playbackMode).toBe("paused");
			expect(state.cardsRevealed).toBe(true);
			expect(state.seqCursor).toBe(2);
			// All steps in sequence should be revealed
			expect(state.revealedNodeIds).toContain("a");
			expect(state.revealedNodeIds).toContain("b");
			expect(state.revealedNodeIds).toContain("c");
			expect(state.revealedNodeIds).toContain("root");
			// Extra is NOT in sequence or any reveal list
			expect(state.revealedNodeIds).not.toContain("extra");
		});

		it("goToStart resets and play restarts from sequence[0]", () => {
			const s = createEngineStore(makeSequenceConfig());
			s.getState().play();
			s.getState().advanceToNext();
			s.getState().goToStart();
			expect(s.getState().activeStepId).toBeNull();
			expect(s.getState().playbackMode).toBe("idle");
			expect(s.getState().seqCursor).toBeNull();
			expect(s.getState().cameraTarget).toBeNull();
			s.getState().play();
			expect(s.getState().activeStepId).toBe("a");
		});

		it("goToStep activates target without backfilling reveals", () => {
			const s = createEngineStore(makeSequenceConfig());
			s.getState().goToStep("b"); // jump to last in sequence
			const state = s.getState();
			expect(state.activeStepId).toBe("b");
			// Should only add the clicked node — no backfill of intermediate entries.
			// "a" is in revealedNodeIds from initialization (it's the first sequence entry).
			expect(state.revealedNodeIds).toContain("b");
			expect(state.revealedNodeIds).toContain("a"); // initial
			expect(state.revealedNodeIds).not.toContain("c"); // intermediate — not backfilled
			expect(state.revealedNodeIds).not.toContain("root"); // from c's reveal — not backfilled
			// seqCursor jumps so playback continues from here
			expect(state.seqCursor).toBe(2);
		});

		it("focus expands the world: skip reveals for already-revealed entries", () => {
			// Sequence: ["a", { select: "c", reveal: ["root", "b"] }, "b"]
			// Indices:    0                  1                          2
			const s = createEngineStore(makeSequenceConfig());
			s.getState().play(); // index 0: "a" revealed
			s.getState().advanceToNext(); // index 1: c, root, b revealed
			expect(s.getState().activeStepId).toBe("c");

			// Click back to "a" (index 0)
			s.getState().goToStep("a");
			expect(s.getState().seqCursor).toBe(0);

			// Advance: entry 1 has select="c" which is already revealed → no new reveals
			s.getState().advanceToNext();
			expect(s.getState().seqCursor).toBe(1);
			expect(s.getState().activeStepId).toBe("c");
			// b was already revealed by the first pass — no change
			expect(s.getState().revealedNodeIds).toContain("b");

			// Advance: entry 2 has select="b" which is already revealed → no new reveals
			s.getState().advanceToNext();
			expect(s.getState().seqCursor).toBe(2);
			expect(s.getState().activeStepId).toBe("b");

			// At end → pause
			s.getState().advanceToNext();
			expect(s.getState().playbackMode).toBe("paused");
		});

		it("cross-path reveals via watermark: only reveals up to the needed depth, not everything", () => {
			// Graph: hub -> a1 -> a2 -> a3
			//            -> b1 -> b2 -> b3
			// Sequence is depth-synced: Path A entries carry cross-path reveals.
			// After jumping to Path B, advancing should only reveal the next
			// depth level — not process all remaining entries.
			const graph: Record<string, Step> = {
				hub: {
					id: "hub",
					type: "step",
					label: "Hub",
					description: "",
					next: ["a1", "b1"],
					cards: [],
					narrator: "",
				},
				a1: { id: "a1", type: "step", label: "A1", description: "", next: ["a2"], cards: [], narrator: "" },
				a2: { id: "a2", type: "step", label: "A2", description: "", next: ["a3"], cards: [], narrator: "" },
				a3: { id: "a3", type: "step", label: "A3", description: "", next: [], cards: [], narrator: "" },
				b1: { id: "b1", type: "step", label: "B1", description: "", next: ["b2"], cards: [], narrator: "" },
				b2: { id: "b2", type: "step", label: "B2", description: "", next: ["b3"], cards: [], narrator: "" },
				b3: { id: "b3", type: "step", label: "B3", description: "", next: [], cards: [], narrator: "" },
			};
			const s = createEngineStore({
				graph,
				positions: {
					hub: { x: 0, y: 0 },
					a1: { x: 200, y: 0 },
					a2: { x: 400, y: 0 },
					a3: { x: 600, y: 0 },
					b1: { x: 200, y: 200 },
					b2: { x: 400, y: 200 },
					b3: { x: 600, y: 200 },
				},
				groups: {},
				pathTransitions: {},
				playbackSequence: [
					"hub",
					{ select: "a1", reveal: ["b1"] }, // depth 1
					{ select: "a2", reveal: ["b2"] }, // depth 2
					{ select: "a3", reveal: ["b3"] }, // depth 3
					"b1", // revisit (entry 4)
					"b2", // revisit (entry 5)
					"b3", // revisit (entry 6)
				],
			});

			// Play through hub + a1 (entries 0-1). Watermark = 1.
			s.getState().play(); // cursor=0, watermark=0
			s.getState().advanceToNext(); // cursor=1, watermark=1: a1 + b1 revealed
			expect(s.getState().activeStepId).toBe("a1");
			expect(s.getState().revealedNodeIds).toContain("b1"); // cross-path
			expect(s.getState().revealWatermark).toBe(1);

			// Jump to Path B (goToStep doesn't change watermark)
			s.getState().goToStep("b1");
			expect(s.getState().seqCursor).toBe(4);
			expect(s.getState().revealWatermark).toBe(1); // unchanged!

			// Advance: next is b2 (entry 5). b2 is NOT revealed yet.
			// Watermark should process entry 2 (which reveals a2 + b2) and stop —
			// NOT process entries 2-5 (which would reveal a3, b3 = everything).
			s.getState().advanceToNext();
			expect(s.getState().activeStepId).toBe("b2");
			expect(s.getState().revealedNodeIds).toContain("b2"); // destination revealed
			expect(s.getState().revealedNodeIds).toContain("a2"); // cross-path from entry 2

			// Key assertion: deeper nodes should NOT be revealed yet
			expect(s.getState().revealedNodeIds).not.toContain("a3");
			expect(s.getState().revealedNodeIds).not.toContain("b3");

			// Watermark should stop at entry 2 (where b2 was revealed), not entry 5
			expect(s.getState().revealWatermark).toBe(2);
		});

		it("goToStep on non-sequenced node activates it without sequence-based revealing", () => {
			const s = createEngineStore(makeSequenceConfig());
			s.getState().goToStep("extra"); // not in sequence
			expect(s.getState().activeStepId).toBe("extra");
			expect(s.getState().revealedNodeIds).toContain("extra");
		});

		it("initialStepId overrides sequence[0] as start", () => {
			const config = makeSequenceConfig();
			const s = createEngineStore({ ...config, initialStepId: "c" });
			s.getState().play();
			// initialStepId takes precedence over sequence[0]
			expect(s.getState().activeStepId).toBe("c");
		});

		it("string entries in sequence work the same as object entries", () => {
			const graph: Record<string, Step> = {
				root: { id: "root", type: "step", label: "Root", description: "", next: ["x"], cards: [], narrator: "" },
				x: { id: "x", type: "step", label: "X", description: "", next: ["y"], cards: [], narrator: "" },
				y: { id: "y", type: "step", label: "Y", description: "", next: [], cards: [], narrator: "" },
			};
			const s = createEngineStore({
				graph,
				positions: { root: { x: 0, y: 0 }, x: { x: 100, y: 0 }, y: { x: 200, y: 0 } },
				groups: {},
				pathTransitions: {},
				playbackSequence: ["x", "y"],
			});
			s.getState().play();
			expect(s.getState().activeStepId).toBe("x");
			s.getState().advanceToNext();
			expect(s.getState().activeStepId).toBe("y");
		});

		// --- Select-less entries ---

		it("advanceToNext through select-less entry sets activeStepId to null", () => {
			const graph: Record<string, Step> = {
				root: { id: "root", type: "step", label: "Root", description: "", next: ["x"], cards: [], narrator: "" },
				x: { id: "x", type: "step", label: "X", description: "", next: [], cards: [], narrator: "" },
			};
			const s = createEngineStore({
				graph,
				positions: { root: { x: 0, y: 0 }, x: { x: 100, y: 0 } },
				groups: {},
				pathTransitions: {},
				playbackSequence: ["x", { camera: { fit: ["root", "x"] } }],
			});
			s.getState().play(); // x (cursor=0)
			expect(s.getState().seqCursor).toBe(0);

			s.getState().advanceToNext(); // camera-only entry (cursor=1)
			const state = s.getState();
			expect(state.activeStepId).toBeNull();
			expect(state.overlayVisible).toBe(false);
			expect(state.cardsRevealed).toBe(true);
			expect(state.seqCursor).toBe(1);
			expect(state.cameraTarget).toEqual({ fit: ["root", "x"] });
		});

		it("goToPrev from select-less entry goes back to previous step", () => {
			const graph: Record<string, Step> = {
				root: { id: "root", type: "step", label: "Root", description: "", next: ["x"], cards: [], narrator: "" },
				x: { id: "x", type: "step", label: "X", description: "", next: [], cards: [], narrator: "" },
			};
			const s = createEngineStore({
				graph,
				positions: { root: { x: 0, y: 0 }, x: { x: 100, y: 0 } },
				groups: {},
				pathTransitions: {},
				playbackSequence: ["x", { camera: { fit: ["root", "x"] } }],
			});
			s.getState().play(); // x
			s.getState().advanceToNext(); // camera-only
			expect(s.getState().activeStepId).toBeNull();

			s.getState().goToPrev(); // back to x
			expect(s.getState().activeStepId).toBe("x");
			expect(s.getState().seqCursor).toBe(0);
		});

		it("goToStep cannot target select-less entries (excluded from seqIndex)", () => {
			const graph: Record<string, Step> = {
				root: { id: "root", type: "step", label: "Root", description: "", next: ["x"], cards: [], narrator: "" },
				x: { id: "x", type: "step", label: "X", description: "", next: [], cards: [], narrator: "" },
			};
			const s = createEngineStore({
				graph,
				positions: { root: { x: 0, y: 0 }, x: { x: 100, y: 0 } },
				groups: {},
				pathTransitions: {},
				playbackSequence: ["x", { camera: { fit: ["root", "x"] } }],
			});
			// goToStep("x") should work fine
			s.getState().goToStep("x");
			expect(s.getState().activeStepId).toBe("x");
			expect(s.getState().seqCursor).toBe(0);
		});

		it("goToEnd with select-less last entry sets activeStepId to null", () => {
			const graph: Record<string, Step> = {
				root: { id: "root", type: "step", label: "Root", description: "", next: ["x"], cards: [], narrator: "" },
				x: { id: "x", type: "step", label: "X", description: "", next: [], cards: [], narrator: "" },
			};
			const s = createEngineStore({
				graph,
				positions: { root: { x: 0, y: 0 }, x: { x: 100, y: 0 } },
				groups: {},
				pathTransitions: {},
				playbackSequence: ["x", { camera: { fit: ["root", "x"] } }],
			});
			s.getState().goToEnd();
			const state = s.getState();
			expect(state.activeStepId).toBeNull();
			expect(state.overlayVisible).toBe(false);
			expect(state.seqCursor).toBe(1);
			expect(state.cameraTarget).toEqual({ fit: ["root", "x"] });
		});

		it("explicit camera position is passed through to cameraTarget", () => {
			const graph: Record<string, Step> = {
				root: { id: "root", type: "step", label: "Root", description: "", next: [], cards: [], narrator: "" },
			};
			const s = createEngineStore({
				graph,
				positions: { root: { x: 0, y: 0 } },
				groups: {},
				pathTransitions: {},
				playbackSequence: [{ select: "root", camera: { position: { x: 100, y: 200 }, zoom: 0.5 } }],
			});
			s.getState().play();
			expect(s.getState().cameraTarget).toEqual({ position: { x: 100, y: 200 }, zoom: 0.5 });
		});
	});
});
