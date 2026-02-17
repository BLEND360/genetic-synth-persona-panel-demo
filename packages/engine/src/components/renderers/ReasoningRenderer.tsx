import { useEffect, useRef } from "react";
import { useEngineStore } from "../../core/createStore";
import { useTypewriter } from "../../lib/useTypewriter";
import { useScrollToBottom } from "../overlay/CardStack";

interface ReasoningRendererProps {
	text: string;
	onComplete?: () => void;
}

/** Split text into paragraphs and render each with proper spacing */
function renderParagraphs(text: string) {
	const paragraphs = text.split("\n\n");
	return paragraphs.map((para, i) => {
		const paraKey = `p-${para.slice(0, 32)}`;
		const lines = para.split("\n");
		return (
			<div key={paraKey} className={i > 0 ? "mt-3" : ""}>
				{lines.map((line, j) => {
					const lineKey = `l-${line.slice(0, 32)}-${j}`;
					const isBullet = line.trimStart().startsWith("-") || line.trimStart().startsWith("*");
					if (isBullet) {
						const content = line.trimStart().replace(/^[-*]\s*/, "");
						return (
							<div key={lineKey} className="mt-1 flex gap-2 pl-1">
								<span className="shrink-0 text-gray-400">&#8226;</span>
								<span>{content}</span>
							</div>
						);
					}
					return (
						<span key={lineKey}>
							{j > 0 && <br />}
							{line}
						</span>
					);
				})}
			</div>
		);
	});
}

export function ReasoningRenderer({ text, onComplete }: ReasoningRendererProps) {
	const speed = useEngineStore((s) => s.speed);
	const isRevisit = useEngineStore((s) => s.isRevisit);
	const scrollToBottom = useScrollToBottom();
	// Always stream text — pause only stops auto-advance, not the typewriter
	const { displayedText, isComplete } = useTypewriter(text, speed, false);
	const onCompleteRef = useRef(onComplete);
	onCompleteRef.current = onComplete;

	// On revisit: mark ready immediately (skip typewriter wait)
	useEffect(() => {
		if (isRevisit) {
			onCompleteRef.current?.();
		}
	}, [isRevisit]);

	useEffect(() => {
		if (isComplete) {
			onCompleteRef.current?.();
		}
	}, [isComplete]);

	// Scroll on each typewriter word
	// biome-ignore lint/correctness/useExhaustiveDependencies: displayedText intentionally triggers scroll on each word
	useEffect(() => {
		scrollToBottom();
	}, [displayedText, scrollToBottom]);

	// Revisit: render full text instantly
	if (isRevisit) {
		return <div className="text-sm leading-relaxed text-gray-700">{renderParagraphs(text)}</div>;
	}

	return (
		<div className="text-sm leading-relaxed text-gray-700">
			{isComplete ? (
				renderParagraphs(displayedText)
			) : (
				<p>
					{displayedText}
					<span className="ml-0.5 inline-block h-4 w-[3px] animate-pulse rounded-sm bg-gray-400" />
				</p>
			)}
		</div>
	);
}
