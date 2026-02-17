import type { CardConfig, Step } from "../types";

/**
 * Compute the panel width for a step.
 *
 * Rules:
 * 1. If step has explicit `panelWidth`, use it.
 * 2. If any card has content with a fixed-width type (table, schema), use a wider default.
 * 3. If step type is "setup", use 780.
 * 4. If many cards (>3), use 460.
 * 5. Otherwise, use 420 (the minimum).
 *
 * This function is the single source of truth for panel width.
 * Both DetailPanel (CSS) and useViewportController (camera) call it.
 */
export function panelWidthForStep(step: Step): number {
	if (step.panelWidth) return step.panelWidth;
	if (step.type === "setup") return 780;
	if (hasWideContent(step.cards)) return 560;
	if (step.cards.length > 3) return 460;
	return 420;
}

/** Check if any card has content with a known wide type. */
function hasWideContent(cards: CardConfig[]): boolean {
	for (const card of cards) {
		if (!("content" in card)) continue;
		const content = card.content as { type?: string } | undefined;
		if (!content?.type) continue;
		if (content.type === "table" || content.type === "schema") return true;
	}
	return false;
}
