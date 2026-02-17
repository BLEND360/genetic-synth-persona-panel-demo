import { Check, Cog, Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useEngineStore } from "../../core/createStore";
import { humanizeName } from "../../lib/humanize";
import type { CustomCardProps } from "../../types";
import { type ApprovalPhase, type ComparisonOptions, TeamsMessageRenderer } from "../renderers/TeamsMessageRenderer";

/**
 * Timeline (at 1x speed):
 *   0ms   — tool call appears with spinner
 *   800ms — tool call "resolves": Teams message appears (pending buttons)
 *   2800ms — message transitions to "Approving..."
 *   3800ms — message transitions to "Approved ✓", tool call gets checkmark
 *   4000ms — onComplete fires → CardStack reveals next card (thinking)
 */
const TIMELINE = {
	messageAppear: 800,
	approving: 2800,
	approved: 3800,
	complete: 4000,
} as const;

type Phase = "sending" | "pending" | "approving" | "approved";

export function TeamsApprovalCard({ card, onComplete }: CustomCardProps) {
	const speed = useEngineStore((s) => s.speed);
	const isRevisit = useEngineStore((s) => s.isRevisit);
	const [phase, setPhase] = useState<Phase>(isRevisit ? "approved" : "sending");

	const onCompleteRef = useRef(onComplete);
	onCompleteRef.current = onComplete;

	const toolName = (card.toolCallName as string) ?? "send_teams_approval";
	const toolDescription = (card.toolCallDescription as string) ?? "Routing approval request to Microsoft Teams...";
	const channel = (card.channel as string) ?? "";
	const sender = (card.sender as string) ?? "";
	const title = (card.title as string) ?? "";
	const body = (card.body as string) ?? "";
	const footer = card.footer as string | undefined;
	const options = card.options as ComparisonOptions | undefined;
	const selectionLabels = card.selectionLabels as string[] | undefined;
	const selectionIndex = card.selectionIndex as number | undefined;

	useEffect(() => {
		if (isRevisit) {
			onCompleteRef.current?.();
			return;
		}

		const timers = [
			setTimeout(() => setPhase("pending"), TIMELINE.messageAppear / speed),
			setTimeout(() => setPhase("approving"), TIMELINE.approving / speed),
			setTimeout(() => setPhase("approved"), TIMELINE.approved / speed),
			setTimeout(() => onCompleteRef.current?.(), TIMELINE.complete / speed),
		];

		return () => {
			for (const t of timers) clearTimeout(t);
		};
	}, [speed, isRevisit]);

	const showMessage = phase !== "sending";
	const isResolved = phase === "approved";

	const approvalPhase: ApprovalPhase =
		phase === "approving" ? "approving" : phase === "approved" ? "approved" : "pending";

	return (
		<div className="flex flex-col gap-2">
			{/* Tool call card */}
			<div className="rounded-md border border-gray-200 bg-white">
				<div className="flex items-center gap-2 px-3 py-2">
					<Cog className="h-3.5 w-3.5 shrink-0 text-gray-400" />
					<span className="text-xs font-medium text-gray-700">{humanizeName(toolName)}</span>
					<div className="ml-auto">
						{isResolved ? (
							<Check className="h-3.5 w-3.5 text-gray-400" />
						) : (
							<Loader2 className="h-3.5 w-3.5 animate-spin text-gray-400" />
						)}
					</div>
				</div>
				<div className="border-t border-gray-100 px-3 py-1.5">
					<p className="text-xs text-gray-500">{toolDescription}</p>
				</div>
				{showMessage && (
					<div className="border-t border-gray-100 px-3 py-2">
						<TeamsMessageRenderer
							channel={channel}
							sender={sender}
							title={title}
							body={body}
							footer={footer}
							options={options}
							phase={approvalPhase}
							selectionLabels={selectionLabels}
							selectionIndex={selectionIndex}
						/>
					</div>
				)}
			</div>
		</div>
	);
}
