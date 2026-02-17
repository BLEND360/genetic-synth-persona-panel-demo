import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { initStore, useEngineStore } from "../core/createStore";
import type { StoreConfig } from "../core/storeTypes";
import type { Step } from "../types";
import { initPlaybackEngine } from "./playbackEngine";

// ---------------------------------------------------------------------------
// Fixture: linear graph with configurable timing
// ---------------------------------------------------------------------------

function makeStep(id: string, next: string[], overrides?: Partial<Step>): Step {
	return {
		id,
		type: "step",
		label: id,
		description: "",
		next,
		cards: [],
		narrator: "",
		...overrides,
	};
}

function makeConfig(graphOverrides?: Record<string, Step>): StoreConfig {
	const graph: Record<string, Step> = graphOverrides ?? {
		root: makeStep("root", ["mid"]),
		mid: makeStep("mid", ["end"]),
		end: makeStep("end", []),
	};
	return {
		graph,
		positions: Object.fromEntries(Object.keys(graph).map((id, i) => [id, { x: i * 200, y: 0 }])),
		groups: {},
		pathTransitions: {},
	};
}

describe("playbackEngine", () => {
	let cleanup: () => void;

	beforeEach(() => {
		vi.useFakeTimers();
		initStore(makeConfig());
	});

	afterEach(() => {
		cleanup?.();
		vi.useRealTimers();
	});

	it("does not schedule timer when idle", () => {
		cleanup = initPlaybackEngine();
		vi.advanceTimersByTime(10_000);
		expect(useEngineStore.getState().activeStepId).toBeNull();
	});

	it("auto-advances after cards revealed and default pause elapses", () => {
		useEngineStore.getState().play();
		cleanup = initPlaybackEngine();

		// At root, cards not revealed — no timer fires
		vi.advanceTimersByTime(5_000);
		expect(useEngineStore.getState().activeStepId).toBe("root");

		// Reveal cards → timer starts (default 3000ms)
		useEngineStore.getState().markCardsRevealed();
		vi.advanceTimersByTime(2_999);
		expect(useEngineStore.getState().activeStepId).toBe("root");

		vi.advanceTimersByTime(1);
		expect(useEngineStore.getState().activeStepId).toBe("mid");
	});

	it("respects custom postContentPause", () => {
		initStore(
			makeConfig({
				root: makeStep("root", ["mid"], { postContentPause: 500 }),
				mid: makeStep("mid", []),
			}),
		);
		useEngineStore.getState().play();
		cleanup = initPlaybackEngine();

		useEngineStore.getState().markCardsRevealed();
		vi.advanceTimersByTime(499);
		expect(useEngineStore.getState().activeStepId).toBe("root");

		vi.advanceTimersByTime(1);
		expect(useEngineStore.getState().activeStepId).toBe("mid");
	});

	it("scales pause by speed multiplier", () => {
		useEngineStore.getState().play();
		useEngineStore.getState().setSpeed(2);
		cleanup = initPlaybackEngine();

		useEngineStore.getState().markCardsRevealed();
		// 3000ms / 2x = 1500ms
		vi.advanceTimersByTime(1_499);
		expect(useEngineStore.getState().activeStepId).toBe("root");

		vi.advanceTimersByTime(1);
		expect(useEngineStore.getState().activeStepId).toBe("mid");
	});

	it("clears timer when paused", () => {
		useEngineStore.getState().play();
		cleanup = initPlaybackEngine();

		useEngineStore.getState().markCardsRevealed();
		vi.advanceTimersByTime(1_000);
		useEngineStore.getState().pause();

		vi.advanceTimersByTime(10_000);
		expect(useEngineStore.getState().activeStepId).toBe("root");
	});

	it("cleanup stops all timers and unsubscribes", () => {
		useEngineStore.getState().play();
		cleanup = initPlaybackEngine();

		useEngineStore.getState().markCardsRevealed();
		cleanup();

		vi.advanceTimersByTime(10_000);
		expect(useEngineStore.getState().activeStepId).toBe("root");
	});

	it("re-evaluates when speed changes mid-timer", () => {
		useEngineStore.getState().play();
		cleanup = initPlaybackEngine();

		useEngineStore.getState().markCardsRevealed();
		vi.advanceTimersByTime(1_000);

		// Speed change re-triggers evaluate → new timer at 3000/4 = 750ms
		useEngineStore.getState().setSpeed(4);
		vi.advanceTimersByTime(749);
		expect(useEngineStore.getState().activeStepId).toBe("root");

		vi.advanceTimersByTime(1);
		expect(useEngineStore.getState().activeStepId).toBe("mid");
	});
});
