import { useReactFlow } from "@xyflow/react";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { useEngineStore } from "../../core/createStore";
import { NODE_H, NODE_W } from "../../layout/resolveLayout";
import { panelWidthForStep } from "../../playback/panelWidth";
import { useOverlayStep } from "../../playback/selectors";
import { CardStack } from "./CardStack";
import { StepStatusIndicator } from "./StepStatusIndicator";

/** Max bubble height by step type */
function bubbleMaxHeight(stepType: string): number {
	if (stepType === "setup") return Math.min(window.innerHeight * 0.9, 820);
	return Math.min(window.innerHeight * 0.7, 520);
}

const ARROW_SIZE = 12;
const GAP = 6;

export function DetailPanel() {
	const overlayVisible = useEngineStore((s) => s.overlayVisible);
	const positions = useEngineStore((s) => s.positions);
	const step = useOverlayStep();
	const { flowToScreenPosition, getViewport, setViewport } = useReactFlow();
	const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
	const scrollContainerRef = useRef<HTMLDivElement>(null);

	const overlayStepId = step?.id ?? null;

	// Show bubble once there is enough space. If it fits now, show immediately.
	// If not, shift the viewport to make room, then show once the animation lands.
	const [visibleStepId, setVisibleStepId] = useState<string | null>(null);
	useEffect(() => {
		if (!overlayVisible || !overlayStepId || !step) {
			setVisibleStepId(null);
			return;
		}

		const w = panelWidthForStep(step);
		const flowPos = positions[overlayStepId];

		function getOverflow(): number {
			if (!flowPos) return 0;
			const screenRight = flowToScreenPosition({
				x: flowPos.x + NODE_W,
				y: flowPos.y + NODE_H / 2,
			});
			return screenRight.x + GAP + ARROW_SIZE + w - (window.innerWidth - 16);
		}

		// Already fits — show immediately
		if (getOverflow() <= 0) {
			setVisibleStepId(overlayStepId);
			return;
		}

		// Shift viewport left to make room for the bubble
		const overflow = getOverflow();
		const vp = getViewport();
		setViewport({ x: vp.x - overflow - 20, y: vp.y, zoom: vp.zoom }, { duration: 300 });

		// Poll until the animated viewport shift lands
		let rafId: number;
		const deadline = performance.now() + 600;
		function poll() {
			if (getOverflow() <= 0 || performance.now() > deadline) {
				setVisibleStepId(overlayStepId);
				return;
			}
			rafId = requestAnimationFrame(poll);
		}
		rafId = requestAnimationFrame(poll);
		return () => cancelAnimationFrame(rafId);
	}, [overlayVisible, overlayStepId, step, flowToScreenPosition, getViewport, setViewport, positions]);

	const isVisible = visibleStepId === overlayStepId && overlayVisible;

	// Recompute screen position when overlay target or viewport changes
	useEffect(() => {
		if (!isVisible || !overlayStepId) {
			setPos(null);
			return;
		}

		function computePosition() {
			if (!overlayStepId) return;
			const flowPos = positions[overlayStepId];
			if (!flowPos) return;

			const screenRight = flowToScreenPosition({
				x: flowPos.x + NODE_W,
				y: flowPos.y + NODE_H / 2,
			});

			setPos({ x: screenRight.x + GAP + ARROW_SIZE, y: screenRight.y });
		}

		computePosition();

		// Track viewport changes via lightweight RAF loop
		let rafId: number;
		let lastVp = JSON.stringify(getViewport());

		function poll() {
			const vp = JSON.stringify(getViewport());
			if (vp !== lastVp) {
				lastVp = vp;
				computePosition();
			}
			rafId = requestAnimationFrame(poll);
		}
		rafId = requestAnimationFrame(poll);

		return () => cancelAnimationFrame(rafId);
	}, [isVisible, overlayStepId, flowToScreenPosition, getViewport, positions]);

	// Position bubble anchored to node
	const style = useMemo(() => {
		if (!pos || !step) return undefined;
		const w = panelWidthForStep(step);
		const maxH = bubbleMaxHeight(step.type);
		return { left: pos.x, anchorY: pos.y, width: w, maxHeight: maxH };
	}, [pos, step]);

	return (
		<AnimatePresence>
			{isVisible && step && style && (
				<motion.div
					key={`bubble-${step.id}`}
					initial={{ opacity: 0, x: -8, scale: 0.97, y: "-50%" }}
					animate={{ opacity: 1, x: 0, scale: 1, y: "-50%" }}
					exit={{ opacity: 0, x: -8, scale: 0.97, y: "-50%" }}
					transition={{ duration: 0.2, ease: "easeOut" }}
					className="fixed z-50"
					style={{
						left: style.left,
						top: style.anchorY,
						width: style.width,
						maxHeight: style.maxHeight,
					}}
				>
					{/* Speech-bubble tail pointing left at the node */}
					<div
						className="pointer-events-none absolute -left-[13px] z-10"
						style={{ top: `calc(50% - ${ARROW_SIZE}px)` }}
					>
						<svg width={ARROW_SIZE + 2} height={ARROW_SIZE * 2} viewBox="0 0 16 28">
							<title>Arrow</title>
							<path d="M14 0 L0 14 L14 28" fill="white" stroke="#e5e7eb" strokeWidth="1" />
							<rect x="13" y="0" width="3" height="28" fill="white" />
						</svg>
					</div>

					{/* Bubble body — the scroll container */}
					<div
						ref={scrollContainerRef}
						className="overflow-y-auto rounded-2xl border border-gray-200 bg-white shadow-2xl"
						style={{ maxHeight: style.maxHeight }}
					>
						{/* Sticky header */}
						<div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-5 py-2.5">
							<h2 className="text-sm font-semibold text-gray-800">{step.label}</h2>
							<StepStatusIndicator />
						</div>

						{/* Card stack */}
						<div className="px-5 py-4">
							<CardStack cards={step.cards} scrollContainerRef={scrollContainerRef} />
						</div>
					</div>
				</motion.div>
			)}
		</AnimatePresence>
	);
}
