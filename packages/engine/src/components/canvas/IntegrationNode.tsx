import { Handle, type NodeProps, Position } from "@xyflow/react";
import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { useEngineStore } from "../../core/createStore";
import type { WorkflowNodeData } from "../../layout/types";
import { cn } from "../../lib/cn";
import { useEngineTheme } from "../../theme/ThemeContext";

/* ── Built-in system logos ─────────────────────────────────── */

interface SystemConfig {
	logo: ReactNode;
	accent: string;
}

function SapLogo() {
	return (
		<svg width="28" height="28" viewBox="0 0 28 28" fill="none">
			<title>SAP</title>
			<rect width="28" height="28" rx="4" fill="#0070F2" />
			<text x="14" y="18" textAnchor="middle" fill="white" fontSize="10" fontWeight="700" fontFamily="system-ui">
				SAP
			</text>
		</svg>
	);
}

function AdobeLogo() {
	return (
		<svg width="28" height="28" viewBox="0 0 28 28" fill="none">
			<title>Adobe</title>
			<rect width="28" height="28" rx="4" fill="#EB1000" />
			<path d="M8 21L14 7L20 21H16.5L14.8 17H11.5L8 21Z" fill="white" />
		</svg>
	);
}

function SalesforceLogo() {
	return (
		<svg width="28" height="28" viewBox="0 0 28 28" fill="none">
			<title>Salesforce</title>
			<rect width="28" height="28" rx="4" fill="#00A1E0" />
			<path
				d="M10 11.5C10 10.12 11.12 9 12.5 9C13.2 9 13.82 9.3 14.24 9.78C14.7 9.3 15.35 9 16.08 9C17.46 9 18.58 10.12 18.58 11.5C18.58 11.62 18.57 11.74 18.55 11.85C19.38 12.2 19.96 13.03 19.96 14C19.96 15.3 18.9 16.36 17.6 16.36C17.32 16.36 17.06 16.31 16.82 16.22C16.44 17.02 15.62 17.56 14.68 17.56C14.28 17.56 13.9 17.46 13.58 17.28C13.2 18.12 12.34 18.7 11.34 18.7C10.02 18.7 8.94 17.64 8.92 16.34C8.24 16.02 7.78 15.32 7.78 14.52C7.78 13.48 8.58 12.62 9.6 12.52C9.58 12.42 9.56 12.3 9.56 12.18C9.56 11.82 9.74 11.6 10 11.5Z"
				fill="white"
			/>
		</svg>
	);
}

function JiraLogo() {
	return (
		<svg width="28" height="28" viewBox="0 0 28 28" fill="none">
			<title>Jira</title>
			<rect width="28" height="28" rx="4" fill="#0052CC" />
			<path
				d="M20.36 13.34L14.68 7.66L14 7L9.29 11.71L7.64 13.36C7.35 13.65 7.35 14.13 7.64 14.42L12.57 19.35L14 20.78L18.71 16.07L18.78 16L20.36 14.42C20.65 14.13 20.65 13.63 20.36 13.34ZM14 16.07L11.82 13.89L14 11.71L16.18 13.89L14 16.07Z"
				fill="white"
			/>
		</svg>
	);
}

const BUILTIN_SYSTEMS: Record<string, SystemConfig> = {
	SAP: { logo: <SapLogo />, accent: "border-[#0070F2]" },
	Adobe: { logo: <AdobeLogo />, accent: "border-[#EB1000]" },
	Salesforce: { logo: <SalesforceLogo />, accent: "border-[#00A1E0]" },
	Jira: { logo: <JiraLogo />, accent: "border-[#0052CC]" },
};

function resolveSystem(label: string): SystemConfig | null {
	for (const [key, config] of Object.entries(BUILTIN_SYSTEMS)) {
		if (label.includes(key)) return config;
	}
	return null;
}

/* ── Component ─────────────────────────────────────────────── */

export function IntegrationNode({ data }: NodeProps) {
	const d = data as WorkflowNodeData;
	const isActive = d.isActive ?? false;
	const isDimmed = d.isDimmed ?? false;
	const isVisited = d.isVisited ?? false;
	const resolvedOpacity = (d.opacity as number | undefined) ?? (isDimmed ? 0.4 : 1);
	const cardsRevealed = useEngineStore((s) => s.cardsRevealed);
	const isStepDone = isActive && cardsRevealed;

	const { nodeStyles, nodeLabels, defaultNodeStyle } = useEngineTheme();
	const styles = nodeStyles.integration ?? defaultNodeStyle;
	const typeLabel = nodeLabels.integration ?? "Integration";

	const system = resolveSystem(d.label);
	const description = d.description as string | undefined;
	const isCompleted = isStepDone || (isVisited && !isActive);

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
				"relative w-[260px] rounded-lg border px-3 py-2.5 transition-shadow duration-200 hover:shadow-md",
				system?.accent ?? styles.border,
				styles.bg,
				isActive && "ring-1 ring-slate-400 ring-offset-1",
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
			{isCompleted && (
				<div className="absolute right-2 top-2">
					<svg width="12" height="12" viewBox="0 0 14 14" fill="none" className="text-gray-400" role="img">
						<title>Connected</title>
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
				{system?.logo && <div className="shrink-0 pt-0.5">{system.logo}</div>}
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
				</div>
			</div>

			<Handle type="source" position={Position.Right} className="!h-2 !w-2 !border-gray-300 !bg-gray-400" />
		</motion.div>
	);
}
