import { useShallow } from "zustand/react/shallow";
import { useEngineStore } from "../core/createStore";
import { getActiveGroup } from "../core/graphHelpers";
import type { Step } from "../types";

export function useActiveStep(): Step | null {
	const id = useEngineStore((s) => s.activeStepId);
	const graph = useEngineStore((s) => s.graph);
	return id ? (graph[id] ?? null) : null;
}

export function useOverlayStep(): Step | null {
	const id = useEngineStore((s) => (s.overlayVisible ? s.activeStepId : null));
	const graph = useEngineStore((s) => s.graph);
	return id ? (graph[id] ?? null) : null;
}

export function useActiveBranch(): string | undefined {
	const id = useEngineStore((s) => s.activeStepId);
	const graph = useEngineStore((s) => s.graph);
	return id ? getActiveGroup(graph, id) : undefined;
}

export function usePlaybackControls() {
	return useEngineStore(
		useShallow((s) => ({
			play: s.play,
			pause: s.pause,
			advanceToNext: s.advanceToNext,
			goToStep: s.goToStep,
			goToStart: s.goToStart,
			goToEnd: s.goToEnd,
			playbackMode: s.playbackMode,
		})),
	);
}

export function useIsStepActive(stepId: string): boolean {
	return useEngineStore((s) => s.activeStepId === stepId);
}

export function useVisitedStepIds(): string[] {
	return useEngineStore((s) => s.visitedStepIds);
}

export function useRevealedNodeIds(): string[] {
	return useEngineStore((s) => s.revealedNodeIds);
}
