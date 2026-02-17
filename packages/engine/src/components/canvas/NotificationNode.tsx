import { Handle, type NodeProps, Position } from "@xyflow/react";
import { motion } from "framer-motion";
import { useEngineStore } from "../../core/createStore";
import type { WorkflowNodeData } from "../../layout/types";
import { cn } from "../../lib/cn";
import { useEngineTheme } from "../../theme/ThemeContext";

function TeamsLogo() {
	return (
		<svg width="28" height="28" viewBox="0 0 28 28" fill="none">
			<title>Microsoft Teams</title>
			<rect width="28" height="28" rx="4" fill="#6264A7" />
			<circle cx="16" cy="10.5" r="2.5" fill="white" fillOpacity="0.8" />
			<path d="M11 13h10a1 1 0 011 1v4a3 3 0 01-3 3h-6a3 3 0 01-3-3v-4a1 1 0 011-1z" fill="white" fillOpacity="0.8" />
			<circle cx="10.5" cy="11" r="2" fill="white" />
			<path d="M7 13.5h7a1 1 0 011 1v3.5a2.5 2.5 0 01-2.5 2.5h-4A2.5 2.5 0 016 18v-3.5a1 1 0 011-1z" fill="white" />
		</svg>
	);
}

export function NotificationNode({ data }: NodeProps) {
	const d = data as WorkflowNodeData;
	const isActive = d.isActive ?? false;
	const isDimmed = d.isDimmed ?? false;
	const isVisited = d.isVisited ?? false;
	const resolvedOpacity = (d.opacity as number | undefined) ?? (isDimmed ? 0.4 : 1);
	const cardsRevealed = useEngineStore((s) => s.cardsRevealed);
	const isStepDone = isActive && cardsRevealed;

	const { nodeStyles, nodeLabels, defaultNodeStyle } = useEngineTheme();
	const styles = nodeStyles.notification ?? defaultNodeStyle;
	const typeLabel = nodeLabels.notification ?? "Notification";

	const description = d.description as string | undefined;
	const isProcessed = isStepDone || (isVisited && !isActive);

	return (
		<motion.div
			animate={{
				opacity: resolvedOpacity,
				scale: isActive ? 1.04 : 1,
				boxShadow: isActive
					? `0 0 0 3px ${styles.glowColor}, 0 4px 16px 2px ${styles.glowAlpha}`
					: "0 1px 3px rgba(0,0,0,0.06)",
			}}
			transition={{
				opacity: { duration: 0.3, ease: "easeInOut" },
				scale: { type: "spring", stiffness: 300, damping: 20 },
				boxShadow: { duration: 0.3 },
			}}
			className={cn(
				"relative w-[240px] rounded-lg border px-3 py-2.5 transition-shadow duration-200 hover:shadow-md",
				styles.border,
				styles.bg,
				isActive && "ring-1 ring-[#6264A7]/50 ring-offset-1",
			)}
		>
			{/* Status indicator */}
			{isActive && !isStepDone && (
				<div className="absolute right-2 top-2">
					<svg width="12" height="12" viewBox="0 0 14 14" className="animate-spin text-gray-400" role="img">
						<title>Processing</title>
						<circle
							cx="7"
							cy="7"
							r="5.5"
							stroke="currentColor"
							strokeWidth="1.5"
							fill="none"
							strokeDasharray="20 14"
							strokeLinecap="round"
						/>
					</svg>
				</div>
			)}
			{isProcessed && (
				<div className="absolute right-2 top-2">
					<svg width="12" height="12" viewBox="0 0 14 14" fill="none" className="text-gray-400" role="img">
						<title>Processed</title>
						<path
							d="M3 7.5L6 10.5L11 4"
							stroke="currentColor"
							strokeWidth="1.5"
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
					</svg>
				</div>
			)}

			<Handle type="target" position={Position.Left} className="!h-2 !w-2 !border-gray-300 !bg-gray-400" />

			<div className="flex items-start gap-2.5">
				<div className="shrink-0 pt-0.5">
					<TeamsLogo />
				</div>
				<div className="flex min-w-0 flex-col gap-0.5">
					<span
						className={cn(
							"w-fit rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase leading-none tracking-wide",
							styles.badge,
						)}
					>
						{typeLabel}
					</span>
					<span className="text-sm font-medium leading-tight text-gray-800">{d.label}</span>
					{description && (
						<span className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-gray-500">{description}</span>
					)}
					{isProcessed ? (
						<span className="mt-1.5 flex items-center justify-center gap-1.5 rounded-md bg-emerald-600 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-white">
							<span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-300" />
							Processed
						</span>
					) : (
						<span className="mt-1.5 flex items-center justify-center gap-1.5 rounded-md bg-amber-100 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-amber-700">
							<span className="inline-block h-1.5 w-1.5 rounded-full bg-amber-500" />
							Pending
						</span>
					)}
				</div>
			</div>

			<Handle type="source" position={Position.Right} className="!h-2 !w-2 !border-gray-300 !bg-gray-400" />
		</motion.div>
	);
}
