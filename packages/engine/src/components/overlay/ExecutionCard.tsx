import { Check, Cog, Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useEngineStore } from "../../core/createStore";
import { humanizeName } from "../../lib/humanize";
import type { ToolCall } from "../../types";
import { PanelContentRouter } from "../renderers/RendererRouter";
import { useScrollToBottom } from "./CardStack";

interface ExecutionCardProps {
	title?: string;
	calls: ToolCall[];
	onComplete?: () => void;
}

export function ExecutionCard({ title, calls, onComplete }: ExecutionCardProps) {
	const speed = useEngineStore((s) => s.speed);
	const isRevisit = useEngineStore((s) => s.isRevisit);
	const scrollToBottom = useScrollToBottom();

	const [resolved, setResolved] = useState(isRevisit);

	const onCompleteRef = useRef(onComplete);
	onCompleteRef.current = onComplete;

	const call = calls[0] as ToolCall | undefined;
	const displayTitle = title ?? (call ? humanizeName(call.name) : "Execution");

	// Single animation: spinner → resolved after delay
	useEffect(() => {
		if (isRevisit) {
			setResolved(true);
			onCompleteRef.current?.();
			return;
		}

		setResolved(false);
		const timer = setTimeout(() => {
			setResolved(true);
			onCompleteRef.current?.();
		}, 800 / speed);

		return () => clearTimeout(timer);
	}, [speed, isRevisit]);

	// Scroll when resolved
	useEffect(() => {
		if (resolved) scrollToBottom();
	}, [resolved, scrollToBottom]);

	return (
		<div className="rounded-md border border-gray-200 bg-white">
			<div className="flex items-center gap-2 px-3 py-2">
				<Cog className="h-3.5 w-3.5 shrink-0 text-gray-400" />
				<span className="text-xs font-medium text-gray-700">{displayTitle}</span>
				<div className="ml-auto">
					{resolved ? (
						<Check className="h-3.5 w-3.5 text-gray-400" />
					) : (
						<Loader2 className="h-3.5 w-3.5 animate-spin text-gray-400" />
					)}
				</div>
			</div>
			{call?.description && (
				<div className="border-t border-gray-50 px-3 py-1.5">
					<p className="text-xs text-gray-500">{call.description}</p>
				</div>
			)}
			{resolved && call?.result && (
				<div className="border-t border-gray-100 px-3 py-2">
					<PanelContentRouter content={call.result} />
				</div>
			)}
		</div>
	);
}
