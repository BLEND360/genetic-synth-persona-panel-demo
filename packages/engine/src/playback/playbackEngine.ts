import { useEffect } from "react";
import { useEngineStore } from "../core/createStore";

const DEFAULT_POST_CONTENT_PAUSE = 3000;
/** Pause for camera-only (select-less) entries — lets the camera animation play. */
const CAMERA_ONLY_PAUSE = 1500;

export function initPlaybackEngine(): () => void {
	let timer: ReturnType<typeof setTimeout> | null = null;

	function clearTimer() {
		if (timer !== null) {
			clearTimeout(timer);
			timer = null;
		}
	}

	function evaluate() {
		const { playbackMode, activeStepId, seqCursor, speed, cardsRevealed, graph } = useEngineStore.getState();
		clearTimer();

		if (playbackMode !== "playing") return;

		// Camera-only entry (select-less): auto-advance after a fixed pause
		if (activeStepId === null && seqCursor !== null) {
			const pause = CAMERA_ONLY_PAUSE / speed;
			timer = setTimeout(() => {
				timer = null;
				useEngineStore.getState().advanceToNext();
			}, pause);
			return;
		}

		if (!activeStepId) return;
		if (!cardsRevealed) return;

		const step = graph[activeStepId];
		const pause = (step?.postContentPause ?? DEFAULT_POST_CONTENT_PAUSE) / speed;

		timer = setTimeout(() => {
			timer = null;
			useEngineStore.getState().advanceToNext();
		}, pause);
	}

	const unsubscribe = useEngineStore.subscribe((state, prev) => {
		if (
			state.playbackMode !== prev.playbackMode ||
			state.activeStepId !== prev.activeStepId ||
			state.seqCursor !== prev.seqCursor ||
			state.speed !== prev.speed ||
			state.cardsRevealed !== prev.cardsRevealed
		) {
			evaluate();
		}
	});

	evaluate();

	return () => {
		clearTimer();
		unsubscribe();
	};
}

/** React hook wrapper — call once in App.tsx */
export function usePlaybackEngine(enabled = true): void {
	useEffect(() => {
		if (!enabled) return;
		return initPlaybackEngine();
	}, [enabled]);
}
