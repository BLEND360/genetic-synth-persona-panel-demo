import type { NodeProps } from "@xyflow/react";
import { Handle, Position } from "@xyflow/react";
import { motion } from "framer-motion";
import { useEngineStore } from "../../core/createStore";
import type { WorkflowNodeData } from "../../layout/types";
import { cn } from "../../lib/cn";
import { useEngineTheme } from "../../theme/ThemeContext";
import { NodeIcon } from "./NodeIcon";

/**
 * Standard node component for all step types.
 *
 * Reads WorkflowNodeData from ReactFlow's `data` bag and renders a theme-driven
 * node. Use directly in nodeTypes — no adapter wrapper needed:
 *
 *   export const nodeTypes: NodeTypes = {
 *     setup: BaseNode,
 *     briefing: BaseNode,
 *     reasoning: BaseNode,
 *     action: BaseNode,
 *   };
 */
export function BaseNode({ data }: NodeProps) {
	const d = data as WorkflowNodeData;
	const label = d.label;
	const type = d.stepType;
	const isActive = d.isActive ?? false;
	const isDimmed = d.isDimmed ?? false;
	const isVisited = d.isVisited ?? false;
	const opacity = d.opacity as number | undefined;
	const description = d.description as string | undefined;
	const metadata = d.metadata as string | undefined;
	const nodeStyle = d.nodeStyle;
	const compact = (d.compact as boolean) ?? false;

	const { nodeStyles, nodeLabels, defaultNodeStyle } = useEngineTheme();
	const themeStyle = nodeStyles[type] ?? defaultNodeStyle;
	const styles = nodeStyle ? { ...themeStyle, ...nodeStyle } : themeStyle;
	const typeLabel = nodeLabels[type] ?? type;
	const resolvedOpacity = opacity ?? (isDimmed ? 0.4 : 1);
	const cardsRevealed = useEngineStore((s) => s.cardsRevealed);
	const isStepDone = isActive && cardsRevealed;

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
				"relative rounded-lg border transition-shadow duration-200 hover:shadow-md",
				compact ? "min-h-[44px] w-[200px] px-2.5 py-1.5" : "min-h-[70px] w-[260px] px-3 py-2.5",
				styles.border,
				styles.bg,
				isActive && "ring-1 ring-offset-1",
			)}
		>
			{/* Internal status indicator */}
			{isActive && !isStepDone && (
				<div className="absolute right-2 top-2">
					<svg width="14" height="14" viewBox="0 0 14 14" className="animate-spin text-gray-400" role="img">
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
			{(isStepDone || (isVisited && !isActive)) && (
				<div className="absolute right-2 top-2">
					<svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="text-gray-400" role="img">
						<title>Completed</title>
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

			<div className="flex flex-col gap-1.5">
				<div className="flex items-center gap-1.5">
					<NodeIcon type={type} className={cn("shrink-0", styles.iconColor)} />
					<span
						className={cn(
							"w-fit rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase leading-none tracking-wide",
							styles.badge,
						)}
					>
						{typeLabel}
					</span>
				</div>
				<span className="text-sm font-medium leading-[18px] text-gray-800">{label}</span>
				{description && <span className="line-clamp-3 text-[11px] leading-[16px] text-gray-500">{description}</span>}
				{metadata && (isVisited || isActive) && <span className="mt-0.5 text-[10px] text-gray-400">{metadata}</span>}
			</div>

			<Handle type="source" position={Position.Right} className="!h-2 !w-2 !border-gray-300 !bg-gray-400" />
		</motion.div>
	);
}
