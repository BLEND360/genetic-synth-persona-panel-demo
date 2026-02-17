import { useEngineStore } from "../core/createStore";

/** Returns true when the detail panel is showing a step with schema content (ERD). */
export function useIsErdPanelOpen(): boolean {
	const overlayVisible = useEngineStore((s) => s.overlayVisible);
	const activeStepId = useEngineStore((s) => s.activeStepId);
	const graph = useEngineStore((s) => s.graph);

	if (!overlayVisible || !activeStepId) return false;
	const step = graph[activeStepId];
	if (!step) return false;

	return step.cards.some((card) => "content" in card && (card.content as { type: string })?.type === "schema");
}
