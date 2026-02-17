import { motion } from "framer-motion";
import type { ComponentType, ReactNode, RefObject } from "react";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useEngineStore } from "../../core/createStore";
import type { BuiltinCardConfig, CardConfig, PriorityItem } from "../../types";
import { PanelContentRouter } from "../renderers/RendererRouter";
import { useCardRegistry } from "./CardRegistry";
import { ContentCard } from "./ContentCard";
import { ExecutionCard } from "./ExecutionCard";
import { ThinkingBridge } from "./ThinkingBridge";

/** Default delay between revealing successive cards (ms at 1x speed) */
const DEFAULT_CARD_REVEAL_DELAY_MS = 800;

/** Context for child components to request a scroll-to-bottom. */
const ScrollContext = createContext<() => void>(() => {});
export const useScrollToBottom = (): (() => void) => useContext(ScrollContext);

/** Fires a callback on mount — used for static cards that have no streaming animation. */
function OnMount({ callback }: { callback?: () => void }) {
	const callbackRef = useRef(callback);
	callbackRef.current = callback;
	useEffect(() => {
		callbackRef.current?.();
	}, []);
	return null;
}

/** Props for the priority card component — provided by the consuming app */
export interface PriorityCardProps {
	priority: PriorityItem;
}

const PriorityCardContext = createContext<ComponentType<PriorityCardProps> | null>(null);

/** Wrap your app in this to provide a custom PriorityCard renderer */
export const PriorityCardProvider = PriorityCardContext.Provider;

/** Fallback priority card when no custom one is provided */
function DefaultPriorityCard({ priority }: PriorityCardProps) {
	return (
		<div className="relative overflow-hidden rounded-md border border-gray-200 bg-white p-4">
			{priority.color && <div className={`absolute inset-y-0 left-0 w-[3px] ${priority.color}`} />}
			<h4 className="text-base font-semibold text-gray-800">{priority.title}</h4>
			<p className="mt-1 text-sm text-gray-500">{priority.description}</p>
		</div>
	);
}

interface CardStackProps {
	cards: CardConfig[];
	cardRevealDelay?: number;
	scrollContainerRef?: RefObject<HTMLDivElement | null>;
}

export function CardStack({ cards, cardRevealDelay, scrollContainerRef }: CardStackProps) {
	const speed = useEngineStore((s) => s.speed);
	const isRevisit = useEngineStore((s) => s.isRevisit);
	const markCardsRevealed = useEngineStore((s) => s.markCardsRevealed);
	const [revealedCount, setRevealedCount] = useState(isRevisit ? cards.length : 1);
	const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
	const containerRef = useRef<HTMLDivElement>(null);
	const PriorityCard = useContext(PriorityCardContext) ?? DefaultPriorityCard;

	// On revisit, mark all cards revealed immediately
	useEffect(() => {
		if (isRevisit) {
			markCardsRevealed();
		}
	}, [isRevisit, markCardsRevealed]);

	// When the current card signals completion, wait then reveal the next card.
	// Cards always stream regardless of playback mode — paused only prevents
	// auto-advance to the next step (handled by playbackEngine).
	const handleCardComplete = useCallback(
		(cardIndex: number) => {
			// Only the currently-revealed card can trigger the next one
			setRevealedCount((current) => {
				if (cardIndex !== current - 1) return current;

				if (cardIndex >= cards.length - 1) {
					// Last card completed — brief delay lets the card's layout
					// settle so ResizeObserver can scroll before auto-advance.
					setTimeout(() => markCardsRevealed(), 300);
					return current;
				}

				// Schedule next card reveal after delay
				if (timerRef.current) clearTimeout(timerRef.current);
				const delay = (cardRevealDelay ?? DEFAULT_CARD_REVEAL_DELAY_MS) / speed;
				timerRef.current = setTimeout(() => {
					setRevealedCount((c) => Math.min(c + 1, cards.length));
				}, delay);

				return current;
			});
		},
		[cards.length, speed, cardRevealDelay, markCardsRevealed],
	);

	// Cleanup timer
	useEffect(() => {
		return () => {
			if (timerRef.current) clearTimeout(timerRef.current);
		};
	}, []);

	// Scroll callback — components call this when their content grows.
	// Sets scrollTop directly (no rAF) since React effects fire after DOM commit,
	// so scrollHeight is always up-to-date when this is called.
	const scrollToBottom = useCallback(() => {
		if (isRevisit) return;
		const el = scrollContainerRef?.current;
		if (el) el.scrollTop = el.scrollHeight;
	}, [isRevisit, scrollContainerRef]);

	// Auto-scroll via ResizeObserver on the card container.
	// Framer-motion measures card dimensions asynchronously after React's DOM commit,
	// so scrollHeight may not reflect the full card height at useEffect time.
	// ResizeObserver fires when the content's layout dimensions actually change,
	// catching the moment the card settles. We capture `scrollEl` at setup time
	// so it remains valid even if scrollContainerRef later points elsewhere
	// (e.g., after auto-advance switches to the next step's container).
	useEffect(() => {
		if (isRevisit) return;
		const content = containerRef.current;
		const scrollEl = scrollContainerRef?.current;
		if (!content || !scrollEl) return;

		const observer = new ResizeObserver(() => {
			scrollEl.scrollTop = scrollEl.scrollHeight;
		});
		observer.observe(content);
		return () => observer.disconnect();
	}, [isRevisit, scrollContainerRef]);

	const visibleCards = isRevisit ? cards : cards.slice(0, revealedCount);
	const cardRegistry = useCardRegistry();

	function renderCard(card: CardConfig, onComplete: (() => void) | undefined): ReactNode {
		// Check custom card registry first — allows custom card types
		const CustomCard = cardRegistry[card.type];
		if (CustomCard) {
			return <CustomCard card={card} onComplete={onComplete} />;
		}

		// After registry check, remaining cards are builtin types
		const b = card as BuiltinCardConfig;
		switch (b.type) {
			case "thinking":
				return <ThinkingBridge text={b.text} onComplete={onComplete} />;
			case "priority":
				return (
					<div className="flex flex-col gap-3">
						<OnMount callback={onComplete} />
						{b.priorities.map((p) => (
							<PriorityCard key={p.path} priority={p} />
						))}
					</div>
				);
			case "result": {
				const isChart = b.content.type === "chart";
				return (
					<ContentCard
						variant="result"
						title={b.title ?? (isChart ? "Forecast" : "Prediction Results")}
						icon={b.icon ?? (isChart ? "chart" : "table")}
						onMount={onComplete}
					>
						<PanelContentRouter content={b.content} />
					</ContentCard>
				);
			}
			case "execution":
				return <ExecutionCard title={b.title} calls={b.calls} onComplete={onComplete} />;
			case "outcome":
				return (
					<ContentCard variant="outcome" title={b.title ?? "Outcome"} icon={b.icon ?? "check"} onMount={onComplete}>
						<PanelContentRouter content={b.content} />
					</ContentCard>
				);
			case "observation":
				// Fixed-height mode — for embedding ReactFlow or other sized content
				if (b.height) {
					return (
						<div className="overflow-hidden rounded-md border border-gray-200 bg-white" style={{ height: b.height }}>
							<OnMount callback={onComplete} />
							<PanelContentRouter content={b.content} />
						</div>
					);
				}
				return (
					<ContentCard variant="observation" title={b.title ?? "Data Scan"} icon={b.icon ?? "eye"} onMount={onComplete}>
						<PanelContentRouter content={b.content} />
					</ContentCard>
				);
			default: {
				const _exhaustive: never = b;
				return (
					<div className="rounded-lg border border-gray-200 p-4 text-sm text-gray-500">
						<OnMount callback={onComplete} />
						Unknown card type: {(_exhaustive as BuiltinCardConfig).type}
					</div>
				);
			}
		}
	}

	return (
		<ScrollContext.Provider value={scrollToBottom}>
			<div ref={containerRef} className="flex flex-col gap-4">
				{visibleCards.map((card, i) => (
					<motion.div
						key={`${card.type}-${i}`}
						initial={{ opacity: 0, y: 8 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.25, delay: isRevisit ? i * 0.08 : 0 }}
					>
						{renderCard(card, isRevisit ? undefined : () => handleCardComplete(i))}
					</motion.div>
				))}
			</div>
		</ScrollContext.Provider>
	);
}
