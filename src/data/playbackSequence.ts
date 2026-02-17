import type { PlaybackSequenceEntry } from "@blend/cinematic-engine";

/**
 * Explicit playback sequence — defines the narrative order.
 *
 * The graph's `next[]` edges control visual connections on the canvas.
 * This sequence controls what the audience sees and when.
 *
 * Key pattern: when paths branch, use `reveal` to show both branches
 * simultaneously, then visit each branch in turn.
 */
export const playbackSequence: PlaybackSequenceEntry[] = [
	// Trunk
	"connect",
	"explore",

	// Branch out: select Path A's first node, reveal Path B + showcase at the same time
	{ select: "deep-dive", reveal: ["quick-win", "showcase"] },

	// Continue down Path A
	"recommend",
	"notify",

	// Visit Path B (already revealed, so camera just moves there)
	"quick-win",
	"apply-fix",

	// Visit Path C: Custom Extension Showcase
	"showcase",

	// Finale: zoom out to show the entire workflow
	{ camera: { fit: ["connect", "explore", "deep-dive", "recommend", "notify", "quick-win", "apply-fix", "showcase"] } },
];
