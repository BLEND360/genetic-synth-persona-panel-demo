import { useEffect } from "react";
import { useEngineStore } from "../core/createStore";
import { isInputFocused } from "../lib/isInputFocused";

/** Playback keyboard shortcuts — Space, arrows, Home, End, Escape. */
export function useKeyboardShortcuts(enabled = true): void {
	useEffect(() => {
		if (!enabled) return;
		function handleKeyDown(e: KeyboardEvent) {
			if (isInputFocused(e)) return;

			const store = useEngineStore.getState();

			switch (e.code) {
				case "Escape": {
					if (store.overlayVisible) {
						store.closeOverlay();
					}
					break;
				}
				case "Space": {
					e.preventDefault();
					if (store.playbackMode === "playing") {
						store.pause();
					} else {
						store.play();
					}
					break;
				}
				case "ArrowRight": {
					e.preventDefault();
					if (store.playbackMode === "playing") {
						store.pause();
					}
					store.advanceToNext();
					break;
				}
				case "ArrowLeft": {
					e.preventDefault();
					store.goToPrev();
					break;
				}
				case "Home": {
					e.preventDefault();
					store.goToStart();
					break;
				}
				case "End": {
					e.preventDefault();
					store.goToEnd();
					break;
				}
			}
		}

		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [enabled]);
}
