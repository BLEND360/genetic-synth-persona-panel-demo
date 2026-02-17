import type { CameraSlice } from "../camera/types";
import type { Annotation, Group, PlaybackSlice, Step } from "../types";

/**
 * Camera target for a playback sequence entry.
 * - `{ fit: string[] }` — fit the given node IDs in the viewport
 * - `{ position, zoom }` — manual viewport position
 */
export type CameraTarget = { fit: string[] } | { position: { x: number; y: number }; zoom: number };

/**
 * A single entry in the playback sequence.
 * - `string` — shorthand for `{ select: id }` (select + camera follows this node)
 * - `{ select?, reveal?, camera? }` — explicit control:
 *   - `select` — which node is active (overlay, highlight, cards). Omit for camera-only entries.
 *   - `reveal` — additional node IDs to make visible at this point
 *   - `camera` — explicit camera target. Defaults to `{ fit: [select] }` when select is set.
 */
export type PlaybackSequenceEntry = string | { select?: string; reveal?: string[]; camera?: CameraTarget };

export interface StoreConfig {
	graph: Record<string, Step>;
	positions: Record<string, { x: number; y: number }>;
	/** Group definitions keyed by group ID (semantic only — no visual data). */
	groups: Record<string, Group>;
	/** Visual bounds for groups. Keyed by group ID. Omit to auto-compute from children. */
	groupBounds?: Record<string, { x: number; y: number; width: number; height: number }>;
	pathTransitions: Record<string, string>;
	/** Step to begin playback from. Defaults to the graph root (or sequence[0] if sequence is provided). */
	initialStepId?: string;
	/**
	 * Explicit playback sequence. When provided, advanceToNext/goToPrev follow this
	 * ordered list instead of walking graph edges. Each entry specifies the step to
	 * activate and optionally additional nodes to reveal at that point.
	 *
	 * The graph topology still defines visual edges on the canvas — the sequence
	 * only controls the narrative playback order.
	 */
	playbackSequence?: PlaybackSequenceEntry[];
	/** Canvas annotations tied to playback steps. */
	annotations?: Annotation[];
	/** Enable layout editing mode (drag nodes, export positions). Default: false */
	layoutMode?: boolean;
}

export type EngineStore = PlaybackSlice &
	CameraSlice & {
		/** The scene graph — injected at store creation, read-only at runtime. */
		graph: Record<string, Step>;
		/** Node positions — injected at store creation, read-only at runtime. */
		positions: Record<string, { x: number; y: number }>;
		/** Group definitions — injected at store creation, read-only at runtime. */
		groups: Record<string, Group>;
		/** Visual bounds for groups — injected at store creation, read-only at runtime. */
		groupBounds: Record<string, { x: number; y: number; width: number; height: number }>;
		/** Path transition map — injected at store creation, read-only at runtime. */
		pathTransitions: Record<string, string>;
		/** Canvas annotations — injected at store creation, read-only at runtime. */
		annotations: Annotation[];
	};
