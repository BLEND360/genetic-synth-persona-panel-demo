import { useEffect, useRef } from "react";
import { useEngineStore } from "../../core/createStore";
import { useTypewriter } from "../../lib/useTypewriter";
import { useScrollToBottom } from "./CardStack";

interface ThinkingBridgeProps {
	text: string;
	onComplete?: () => void;
}

export function ThinkingBridge({ text, onComplete }: ThinkingBridgeProps) {
	const speed = useEngineStore((s) => s.speed);
	const isRevisit = useEngineStore((s) => s.isRevisit);
	const { displayedText, isComplete } = useTypewriter(text, speed);
	const scrollToBottom = useScrollToBottom();
	const onCompleteRef = useRef(onComplete);
	onCompleteRef.current = onComplete;

	useEffect(() => {
		if (isComplete || isRevisit) {
			onCompleteRef.current?.();
		}
	}, [isComplete, isRevisit]);

	// Scroll on each typewriter word — the standard chat auto-scroll pattern
	// biome-ignore lint/correctness/useExhaustiveDependencies: displayedText intentionally triggers scroll on each word
	useEffect(() => {
		scrollToBottom();
	}, [displayedText, scrollToBottom]);

	const shownText = isRevisit ? text : displayedText;

	// Parse **bold** markers into <strong> elements
	const parts = shownText.split(/(\*\*.*?\*\*)/g).map((part, i) => {
		if (part.startsWith("**") && part.endsWith("**")) {
			return (
				// biome-ignore lint/suspicious/noArrayIndexKey: stable order from deterministic string split
				<strong key={i} className="font-semibold text-gray-700">
					{part.slice(2, -2)}
				</strong>
			);
		}
		return part;
	});

	return (
		<p className="whitespace-pre-line px-1 text-sm italic leading-relaxed text-gray-500">
			{parts}
			{!isRevisit && !isComplete && <span className="ml-0.5 inline-block h-3.5 w-[2px] animate-pulse bg-gray-400" />}
		</p>
	);
}
