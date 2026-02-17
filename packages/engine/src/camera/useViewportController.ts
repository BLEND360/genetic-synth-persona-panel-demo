import { useReactFlow } from "@xyflow/react";
import { useEffect, useRef, useState } from "react";
import { useEngineStore } from "../core/createStore";
import { LAYOUT_MODE } from "../layout/layoutMode";
import { NODE_H, NODE_W } from "../layout/resolveLayout";
import { panelWidthForStep } from "../playback/panelWidth";
import type { Step } from "../types";

/** Gap + arrow between node and panel (matches DetailPanel GAP + ARROW_SIZE). */
const PANEL_GAP = 18;
/** Right margin from panel edge to window edge. */
const PANEL_MARGIN = 20;

/** Total right-side space needed for a step's panel + gaps. */
function panelSpaceForStep(graph: Record<string, Step>, stepId: string): number {
	const step = graph[stepId];
	if (!step) return 460 + PANEL_GAP + PANEL_MARGIN;
	return panelWidthForStep(step) + PANEL_GAP + PANEL_MARGIN;
}

/** Fixed zoom level for node-following. */
const FOLLOW_ZOOM = 0.95;

/**
 * Vertical anchor ratio — where nodes sit relative to the container height.
 * 0.5 = exact center; lower values shift nodes upward to compensate for
 * browser chrome and app header, making them feel visually centered.
 */
const VERTICAL_CENTER = 0.42;

export function useViewportController(
	absolutePositions: Map<string, { x: number; y: number }>,
	containerRef: React.RefObject<HTMLDivElement | null>,
): { ready: boolean } {
	const { setViewport } = useReactFlow();
	const lastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
	const [ready, setReady] = useState(false);

	// Initial viewport positioning on mount — snap instantly, then signal ready
	useEffect(() => {
		const timer = setTimeout(() => {
			const container = containerRef.current;
			if (!container) return;
			const cH = container.clientHeight;
			const cW = container.clientWidth;
			if (cH === 0 || cW === 0) return;

			if (LAYOUT_MODE) {
				// Layout mode: fit ALL nodes in view
				const allIds = Array.from(absolutePositions.keys());
				if (allIds.length === 0) return;

				let minY = Infinity;
				let maxY = -Infinity;
				let minX = Infinity;
				let maxX = -Infinity;
				for (const id of allIds) {
					const pos = absolutePositions.get(id);
					if (!pos) continue;
					minY = Math.min(minY, pos.y);
					maxY = Math.max(maxY, pos.y + NODE_H);
					minX = Math.min(minX, pos.x);
					maxX = Math.max(maxX, pos.x + NODE_W);
				}
				if (minY === Infinity) return;

				minY -= 40;
				maxY += 15;
				const contentH = maxY - minY;
				const contentW = maxX - minX;
				const zoom = Math.max(0.3, Math.min(Math.min(cH / contentH, cW / contentW), 0.95));
				const x = cW / 2 - ((minX + maxX) / 2) * zoom;
				const y = cH / 2 - ((minY + maxY) / 2) * zoom;
				setViewport({ x, y, zoom }, { duration: 0 });
			} else {
				// Normal mode: focus on the first revealed node
				const state = useEngineStore.getState();
				const targetId = state.activeStepId ?? state.revealedNodeIds[0];
				if (!targetId) return;

				const pos = absolutePositions.get(targetId);
				if (!pos) return;

				const y = cH * VERTICAL_CENTER - (pos.y + NODE_H / 2) * FOLLOW_ZOOM;

				if (state.activeStepId === null) {
					// Idle: center the node — no panel visible yet
					const x = cW / 2 - (pos.x + NODE_W / 2) * FOLLOW_ZOOM;
					setViewport({ x, y, zoom: FOLLOW_ZOOM }, { duration: 0 });
				} else {
					// Active playback: shift left to make room for detail panel
					const space = panelSpaceForStep(state.graph, targetId);
					const x = cW - space - (pos.x + NODE_W) * FOLLOW_ZOOM;
					setViewport({ x, y, zoom: FOLLOW_ZOOM }, { duration: 0 });
				}
			}

			setReady(true);
		}, 80);
		return () => clearTimeout(timer);
	}, [absolutePositions, containerRef, setViewport]);

	// Follow cameraTarget or activeStepId changes (skip in layout mode)
	useEffect(() => {
		if (LAYOUT_MODE) return;

		const unsubscribe = useEngineStore.subscribe((state, prev) => {
			const targetChanged = state.cameraTarget !== prev.cameraTarget;
			const stepChanged = state.activeStepId !== prev.activeStepId;

			if (!targetChanged && !stepChanged) return;

			const container = containerRef.current;
			if (!container) return;
			const cH = container.clientHeight;
			const cW = container.clientWidth;
			if (cH === 0 || cW === 0) return;

			if (lastTimerRef.current) clearTimeout(lastTimerRef.current);

			const target = state.cameraTarget;

			// --- Explicit position + zoom ---
			if (target && "position" in target) {
				lastTimerRef.current = setTimeout(() => {
					setViewport({ x: target.position.x, y: target.position.y, zoom: target.zoom }, { duration: 600 });
				}, 250);
				return;
			}

			// --- Fit multiple nodes ---
			if (target && "fit" in target && target.fit.length > 1) {
				lastTimerRef.current = setTimeout(() => {
					// Use the first node's center as the vertical anchor point
					const anchorPos = absolutePositions.get(target.fit[0]);
					if (!anchorPos) return;
					const anchorCy = anchorPos.y + NODE_H / 2;

					let minX = Infinity;
					let maxX = -Infinity;
					let minY = Infinity;
					let maxY = -Infinity;
					for (const id of target.fit) {
						const pos = absolutePositions.get(id);
						if (!pos) continue;
						minX = Math.min(minX, pos.x);
						maxX = Math.max(maxX, pos.x + NODE_W);
						minY = Math.min(minY, pos.y);
						maxY = Math.max(maxY, pos.y + NODE_H);
					}
					if (minX === Infinity) return;

					const pad = 60;
					minX -= pad;
					maxX += pad;
					minY -= pad;
					maxY += pad;

					const contentW = maxX - minX;
					const contentH = maxY - minY;

					// If there's an active step, reserve panel space on the right
					const panelReserve = state.activeStepId ? panelSpaceForStep(state.graph, state.activeStepId) : 0;
					const availW = cW - panelReserve;

					const zoom = Math.max(0.3, Math.min(Math.min(availW / contentW, cH / contentH), FOLLOW_ZOOM));
					const cx = (minX + maxX) / 2;
					const x = availW / 2 - cx * zoom;
					const y = cH * VERTICAL_CENTER - anchorCy * zoom;
					setViewport({ x, y, zoom }, { duration: 600 });
				}, 250);
				return;
			}

			// --- Fit single node (or legacy activeStepId follow) ---
			const followId = target && "fit" in target ? target.fit[0] : state.activeStepId;
			if (!followId) return;

			const pos = absolutePositions.get(followId);
			if (!pos) return;

			const space = panelSpaceForStep(state.graph, followId);

			lastTimerRef.current = setTimeout(() => {
				const x = cW - space - (pos.x + NODE_W) * FOLLOW_ZOOM;
				const y = cH * VERTICAL_CENTER - (pos.y + NODE_H / 2) * FOLLOW_ZOOM;
				setViewport({ x, y, zoom: FOLLOW_ZOOM }, { duration: 600 });
			}, 250);
		});

		return unsubscribe;
	}, [absolutePositions, containerRef, setViewport]);

	return { ready };
}
