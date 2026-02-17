import { create } from "zustand";
import { setLayoutMode } from "../layout/layoutMode";
import type { Step } from "../types";
import {
	getActiveGroup as _getActiveGroup,
	getAncestors as _getAncestors,
	getRootId as _getRootId,
} from "./graphHelpers";
import type { CameraTarget, EngineStore, StoreConfig } from "./storeTypes";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function addUnique(arr: string[], id: string): string[] {
	return arr.includes(id) ? arr : [...arr, id];
}

/** Follow the graph from a step to find the deepest terminal node (longest path). */
function followToEnd(graph: Record<string, Step>, startId: string): string {
	let deepestTerminal = startId;
	let maxDepth = 0;
	const stack: Array<{ id: string; depth: number }> = [{ id: startId, depth: 0 }];
	const visited = new Set<string>();
	for (let item = stack.pop(); item; item = stack.pop()) {
		if (visited.has(item.id)) continue;
		visited.add(item.id);
		const s = graph[item.id];
		if (!s || s.next.length === 0) {
			if (item.depth >= maxDepth) {
				maxDepth = item.depth;
				deepestTerminal = item.id;
			}
		} else {
			for (const nid of s.next) {
				stack.push({ id: nid, depth: item.depth + 1 });
			}
		}
	}
	return deepestTerminal;
}

/** Collect all step ids reachable from `startId` (inclusive), traversing all branches. */
function collectChain(graph: Record<string, Step>, startId: string): string[] {
	const ids: string[] = [];
	const stack = [startId];
	const visited = new Set<string>();
	let id = stack.pop();
	while (id !== undefined) {
		if (!visited.has(id)) {
			visited.add(id);
			ids.push(id);
			const s = graph[id];
			if (s) {
				// Push in reverse to maintain order (first successor explored first)
				for (let i = s.next.length - 1; i >= 0; i--) {
					stack.push(s.next[i]);
				}
			}
		}
		id = stack.pop();
	}
	return ids;
}

/** Build a child-to-parent map from graph edges. */
function buildParentMap(graph: Record<string, Step>): Map<string, string> {
	const map = new Map<string, string>();
	for (const step of Object.values(graph)) {
		for (const nextId of step.next) {
			if (!map.has(nextId)) {
				map.set(nextId, step.id);
			}
		}
	}
	return map;
}

// ---------------------------------------------------------------------------
// Sequence helpers
// ---------------------------------------------------------------------------

interface NormalizedSeqEntry {
	select: string | null;
	reveal: string[];
	camera: CameraTarget | null;
}

/** Compute the effective camera target for a sequence entry. */
function computeCameraTarget(entry: NormalizedSeqEntry): CameraTarget | null {
	if (entry.camera) return entry.camera;
	if (entry.select) return { fit: [entry.select] };
	return null;
}

/** Reveal a sequence entry's selected node + any additional nodes declared in `reveal`. */
function revealSeqEntry(revealed: string[], entry: NormalizedSeqEntry): string[] {
	let result = entry.select ? addUnique(revealed, entry.select) : revealed;
	for (const r of entry.reveal) {
		result = addUnique(result, r);
	}
	return result;
}

// ---------------------------------------------------------------------------
// Store factory
// ---------------------------------------------------------------------------

export function createEngineStore(config: StoreConfig) {
	const { graph, positions, groups, pathTransitions } = config;
	const groupBounds = config.groupBounds ?? {};
	const annotations = config.annotations ?? [];
	setLayoutMode(config.layoutMode ?? false);
	const rootId = _getRootId(graph);

	// Normalize playback sequence (if provided)
	const seq: NormalizedSeqEntry[] | null = config.playbackSequence
		? config.playbackSequence.map((e) =>
				typeof e === "string"
					? { select: e, reveal: [], camera: null }
					: { select: e.select ?? null, reveal: e.reveal ?? [], camera: e.camera ?? null },
			)
		: null;
	// seqIndex only maps entries that have a `select` (for goToStep node-click lookup)
	const seqIndex: Map<string, number> | null = seq
		? new Map(seq.flatMap((e, i) => (e.select ? [[e.select, i]] : [])))
		: null;

	const parentMap = buildParentMap(graph);
	const startId = config.initialStepId ?? (seq ? (seq[0].select ?? rootId) : rootId);
	const initialRevealed: string[] = startId === rootId ? [rootId] : [startId];

	// Focus history stack for back-navigation (ArrowLeft / goToPrev).
	// Tracks where the camera was before each focus change.
	const focusHistory: Array<{ stepId: string | null; cursor: number | null }> = [];

	return create<EngineStore>()((set, get) => ({
		// --- Injected config (read-only at runtime) ---
		graph,
		positions,
		groups,
		groupBounds,
		pathTransitions,
		annotations,

		// --- PlaybackSlice state ---
		activeStepId: null,
		visitedStepIds: [],
		revealedNodeIds: initialRevealed,
		playbackMode: "idle",
		speed: 1,
		cardsRevealed: false,
		isRevisit: false,
		seqCursor: null,
		revealWatermark: -1,
		cameraTarget: null,

		focusedGroup: null,

		// --- CameraSlice state ---
		overlayAnchor: null,
		overlayVisible: false,

		// --- PlaybackSlice actions ---

		play: () => {
			const { activeStepId, seqCursor } = get();

			if (activeStepId === null && seqCursor === null) {
				// Fresh start
				if (seq && seqIndex) {
					// initialStepId may override the default sequence[0] start
					const startIdx = seqIndex.get(startId) ?? 0;
					const entry = seq[startIdx];
					const selectId = entry.select;
					if (selectId && !graph[selectId]) return;

					// Reveal all entries up to startIdx
					let revealed = [...initialRevealed];
					for (let i = 0; i <= startIdx; i++) {
						revealed = revealSeqEntry(revealed, seq[i]);
					}

					set({
						playbackMode: "playing",
						activeStepId: selectId,
						visitedStepIds: selectId ? [selectId] : [],
						revealedNodeIds: revealed,
						overlayVisible: !!selectId,
						isRevisit: false,
						cardsRevealed: !selectId,
						seqCursor: startIdx,
						revealWatermark: startIdx,
						cameraTarget: computeCameraTarget(entry),
						focusedGroup: null,
					});
				} else {
					if (!graph[startId]) return;
					set({
						playbackMode: "playing",
						activeStepId: startId,
						visitedStepIds: [startId],
						revealedNodeIds: addUnique([...initialRevealed], startId),
						overlayVisible: true,
						isRevisit: false,
						cardsRevealed: false,
						seqCursor: null,
						cameraTarget: null,
						focusedGroup: null,
					});
				}
			} else {
				// Resume from current position
				set({ playbackMode: "playing", overlayVisible: !!activeStepId, focusedGroup: null });
			}
		},

		pause: () => {
			set({ playbackMode: "paused" });
		},

		setSpeed: (speed: number) => {
			set({ speed });
		},

		advanceToNext: () => {
			const { activeStepId, seqCursor, revealWatermark, visitedStepIds, revealedNodeIds, graph, pathTransitions } =
				get();

			// --- Sequence mode ---
			if (seq && seqIndex) {
				// From before first entry: activate at startId's position (respects initialStepId)
				if (seqCursor === null) {
					const startIdx = seqIndex.get(startId) ?? 0;
					const entry = seq[startIdx];
					const selectId = entry.select;
					if (selectId && !graph[selectId]) return;

					let revealed = [...initialRevealed];
					for (let i = 0; i <= startIdx; i++) {
						revealed = revealSeqEntry(revealed, seq[i]);
					}

					set({
						activeStepId: selectId,
						visitedStepIds: selectId ? addUnique(visitedStepIds, selectId) : visitedStepIds,
						revealedNodeIds: revealed,
						overlayVisible: !!selectId,
						isRevisit: false,
						cardsRevealed: !selectId,
						seqCursor: startIdx,
						revealWatermark: startIdx,
						cameraTarget: computeCameraTarget(entry),
					});
					return;
				}

				// At end of sequence — demo complete
				if (seqCursor >= seq.length - 1) {
					set({ playbackMode: "paused" });
					return;
				}

				// Advance to next entry
				focusHistory.push({ stepId: activeStepId, cursor: seqCursor });
				const next = seq[seqCursor + 1];
				const selectId = next.select;
				if (selectId && !graph[selectId]) return;

				// "Focus expands the world": if the next entry is already revealed,
				// just move focus without revealing anything new. New reveals only
				// happen at the frontier (when the entry hasn't been seen yet).
				const entryAlreadyRevealed =
					(!selectId || revealedNodeIds.includes(selectId)) && next.reveal.every((id) => revealedNodeIds.includes(id));

				if (entryAlreadyRevealed) {
					const isRevisit = selectId ? visitedStepIds.includes(selectId) : false;
					set({
						activeStepId: selectId,
						visitedStepIds: selectId ? addUnique(visitedStepIds, selectId) : visitedStepIds,
						overlayVisible: !!selectId,
						isRevisit,
						cardsRevealed: isRevisit || !selectId,
						seqCursor: seqCursor + 1,
						cameraTarget: computeCameraTarget(next),
					});
				} else {
					// Process entries from the reveal watermark forward until the
					// camera destination is revealed. This ensures cross-path nodes
					// are revealed even when seqCursor jumped via goToStep.
					// Stop as soon as selectId appears in revealed — don't over-process.
					let revealed = revealedNodeIds;
					let wm = revealWatermark;
					while (wm < seq.length - 1) {
						wm++;
						revealed = revealSeqEntry(revealed, seq[wm]);
						if (!selectId || revealed.includes(selectId)) break;
					}

					set({
						activeStepId: selectId,
						visitedStepIds: selectId ? addUnique(visitedStepIds, selectId) : visitedStepIds,
						revealedNodeIds: revealed,
						overlayVisible: !!selectId,
						isRevisit: false,
						cardsRevealed: !selectId,
						seqCursor: seqCursor + 1,
						revealWatermark: wm,
						cameraTarget: computeCameraTarget(next),
					});
				}
				return;
			}

			// --- Graph mode: from null → activate first step ---
			if (activeStepId === null) {
				if (!graph[startId]) return;

				const ancestors = _getAncestors(graph, startId);
				let revealed = [rootId];
				for (const aid of ancestors) {
					revealed = addUnique(revealed, aid);
				}
				revealed = addUnique(revealed, startId);

				set({
					activeStepId: startId,
					visitedStepIds: addUnique(visitedStepIds, startId),
					revealedNodeIds: revealed,
					overlayVisible: true,
					isRevisit: false,
					cardsRevealed: false,
				});
				return;
			}

			// --- Graph mode: follow topology ---
			const currentStep = graph[activeStepId];
			if (!currentStep) return;

			if (currentStep.next.length > 0) {
				const nextId = currentStep.next[0];
				if (!graph[nextId]) return;

				let newRevealed = addUnique(revealedNodeIds, nextId);
				for (let i = 1; i < currentStep.next.length; i++) {
					newRevealed = addUnique(newRevealed, currentStep.next[i]);
				}

				set({
					activeStepId: nextId,
					visitedStepIds: addUnique(visitedStepIds, nextId),
					revealedNodeIds: newRevealed,
					overlayVisible: true,
					isRevisit: false,
					cardsRevealed: false,
				});
				return;
			}

			// Terminal — walk up parent chain for unexplored siblings
			let childId = activeStepId;
			let ancestorId = parentMap.get(childId);
			while (ancestorId) {
				const ancestorStep = graph[ancestorId];
				if (ancestorStep && ancestorStep.next.length > 1) {
					const myIndex = ancestorStep.next.indexOf(childId);
					for (let i = myIndex + 1; i < ancestorStep.next.length; i++) {
						const siblingId = ancestorStep.next[i];
						if (!visitedStepIds.includes(siblingId) && graph[siblingId]) {
							set({
								activeStepId: siblingId,
								visitedStepIds: addUnique(visitedStepIds, siblingId),
								revealedNodeIds: addUnique(revealedNodeIds, siblingId),
								overlayVisible: true,
								isRevisit: false,
								cardsRevealed: false,
							});
							return;
						}
					}
				}
				childId = ancestorId;
				ancestorId = parentMap.get(childId);
			}

			// No sibling branches — auto-transition to next path
			const group = _getActiveGroup(graph, activeStepId);
			const pivotId = group ? pathTransitions[group] : undefined;

			if (pivotId && graph[pivotId]) {
				set({
					activeStepId: pivotId,
					visitedStepIds: addUnique(visitedStepIds, pivotId),
					revealedNodeIds: addUnique(revealedNodeIds, pivotId),
					overlayVisible: true,
					isRevisit: false,
					cardsRevealed: false,
				});
				return;
			}

			set({ playbackMode: "paused" });
		},

		goToPrev: () => {
			const { activeStepId, visitedStepIds, graph } = get();

			// --- Sequence mode (history-based back navigation) ---
			if (seq) {
				const prev = focusHistory.pop();
				if (!prev) return;

				const entry = prev.cursor !== null && prev.cursor < seq.length ? seq[prev.cursor] : null;
				const selectId = prev.stepId;
				const isRevisit = selectId ? visitedStepIds.includes(selectId) : false;
				set({
					activeStepId: selectId,
					playbackMode: "paused",
					overlayVisible: !!selectId,
					isRevisit,
					cardsRevealed: selectId ? isRevisit : true,
					seqCursor: prev.cursor,
					cameraTarget: entry ? computeCameraTarget(entry) : null,
					focusedGroup: null,
				});
				return;
			}

			// --- Graph mode ---
			if (!activeStepId) return;
			const prevId = parentMap.get(activeStepId);
			if (!prevId || !graph[prevId]) return;

			const isRevisit = visitedStepIds.includes(prevId);
			set({
				activeStepId: prevId,
				playbackMode: "paused",
				overlayVisible: true,
				isRevisit,
				cardsRevealed: isRevisit,
				focusedGroup: null,
			});
		},

		goToStep: (stepId: string) => {
			const { graph, playbackMode, visitedStepIds, revealedNodeIds } = get();
			if (!graph[stepId]) return;

			const isRevisit = visitedStepIds.includes(stepId);

			// --- Sequence mode ---
			if (seq && seqIndex) {
				const { seqCursor, activeStepId } = get();
				if (seqCursor !== null) {
					focusHistory.push({ stepId: activeStepId, cursor: seqCursor });
				}

				const targetIdx = seqIndex.get(stepId);

				// Move camera to the clicked node. Don't change revealedNodeIds
				// beyond adding the clicked node itself (already visible).
				const newVisited = addUnique(visitedStepIds, stepId);
				const newRevealed = addUnique(revealedNodeIds, stepId);
				const entry = targetIdx !== undefined ? seq[targetIdx] : null;

				set({
					activeStepId: stepId,
					playbackMode: playbackMode === "playing" ? "playing" : "paused",
					visitedStepIds: newVisited,
					revealedNodeIds: newRevealed,
					overlayVisible: true,
					isRevisit,
					cardsRevealed: isRevisit,
					seqCursor: targetIdx ?? get().seqCursor,
					// revealWatermark intentionally NOT changed
					cameraTarget: entry ? computeCameraTarget(entry) : null,
					focusedGroup: null,
				});
				return;
			}

			// --- Graph mode ---
			const ancestors = _getAncestors(graph, stepId);
			const chain = [...ancestors, stepId];

			let newVisited = [...visitedStepIds];
			let newRevealed = [...revealedNodeIds];

			for (const id of chain) {
				newVisited = addUnique(newVisited, id);
				newRevealed = addUnique(newRevealed, id);
			}

			set({
				activeStepId: stepId,
				playbackMode: playbackMode === "playing" ? "playing" : "paused",
				visitedStepIds: newVisited,
				revealedNodeIds: newRevealed,
				overlayVisible: true,
				isRevisit,
				cardsRevealed: isRevisit,
				focusedGroup: null,
			});
		},

		goToStart: () => {
			focusHistory.length = 0;
			set({
				activeStepId: null,
				playbackMode: "idle",
				visitedStepIds: [],
				revealedNodeIds: initialRevealed,
				overlayVisible: false,
				overlayAnchor: null,
				isRevisit: false,
				cardsRevealed: false,
				seqCursor: null,
				revealWatermark: -1,
				cameraTarget: null,
				focusedGroup: null,
			});
		},

		goToEnd: () => {
			const { activeStepId, visitedStepIds, revealedNodeIds, graph, seqCursor } = get();

			// --- Sequence mode ---
			if (seq) {
				focusHistory.push({ stepId: activeStepId, cursor: seqCursor });

				let newVisited = [...visitedStepIds];
				let newRevealed = [...revealedNodeIds];

				for (const entry of seq) {
					if (entry.select) {
						newVisited = addUnique(newVisited, entry.select);
					}
					newRevealed = revealSeqEntry(newRevealed, entry);
				}

				const lastEntry = seq[seq.length - 1];
				const lastSelect = lastEntry.select;

				set({
					activeStepId: lastSelect,
					playbackMode: "paused",
					visitedStepIds: newVisited,
					revealedNodeIds: newRevealed,
					overlayVisible: !!lastSelect,
					isRevisit: true,
					cardsRevealed: true,
					seqCursor: seq.length - 1,
					revealWatermark: seq.length - 1,
					cameraTarget: computeCameraTarget(lastEntry),
				});
				return;
			}

			// --- Graph mode ---
			const fromId = activeStepId ?? startId;
			const terminalId = followToEnd(graph, fromId);

			const fullChain =
				activeStepId !== null
					? [..._getAncestors(graph, fromId), ...collectChain(graph, fromId)]
					: collectChain(graph, startId);

			const seen = new Set<string>();
			const deduped: string[] = [];
			for (const id of fullChain) {
				if (!seen.has(id)) {
					seen.add(id);
					deduped.push(id);
				}
			}

			let newVisited = [...visitedStepIds];
			let newRevealed = [...revealedNodeIds];

			for (const id of deduped) {
				newVisited = addUnique(newVisited, id);
				newRevealed = addUnique(newRevealed, id);
			}

			set({
				activeStepId: terminalId,
				playbackMode: "paused",
				visitedStepIds: newVisited,
				revealedNodeIds: newRevealed,
				overlayVisible: true,
				isRevisit: true,
				cardsRevealed: true,
			});
		},

		focusGroup: (groupName: string) => {
			set({ focusedGroup: groupName });
		},

		markCardsRevealed: () => {
			set({ cardsRevealed: true });
		},

		// --- CameraSlice actions ---

		setOverlayAnchor: (pos: { x: number; y: number } | null) => {
			set({ overlayAnchor: pos });
		},

		openOverlay: () => {
			set({ overlayVisible: true });
		},

		closeOverlay: () => {
			set({ overlayVisible: false });
		},
	}));
}

// ---------------------------------------------------------------------------
// Default singleton — initialized by initStore() in App, then read everywhere.
// This preserves the useEngineStore import pattern during migration.
// ---------------------------------------------------------------------------

type EngineStoreApi = ReturnType<typeof createEngineStore>;

let _store: EngineStoreApi | null = null;

/** Initialize the singleton store. Call once at app startup before rendering. */
export function initStore(config: StoreConfig): EngineStoreApi {
	_store = createEngineStore(config);
	return _store;
}

/** Access the singleton store. Throws if initStore() hasn't been called. */
export const useEngineStore: EngineStoreApi = new Proxy((() => {}) as unknown as EngineStoreApi, {
	get(_target, prop, receiver) {
		if (!_store) throw new Error("Store not initialized — call initStore() first");
		return Reflect.get(_store, prop, receiver);
	},
	apply(_target, thisArg, args) {
		if (!_store) throw new Error("Store not initialized — call initStore() first");
		return Reflect.apply(_store as unknown as (...a: unknown[]) => unknown, thisArg, args);
	},
});
