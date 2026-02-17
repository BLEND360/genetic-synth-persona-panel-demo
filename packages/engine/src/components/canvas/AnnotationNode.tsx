import type { NodeProps } from "@xyflow/react";
import type { LucideIcon } from "lucide-react";
import { CornerLeftDown, CornerLeftUp, CornerRightDown, CornerRightUp } from "lucide-react";

interface AnnotationData {
	label: string;
	arrow?: "down-right" | "down-left" | "up-right" | "up-left" | "none";
	opacity?: number;
	[key: string]: unknown;
}

const ARROW_ICON: Record<string, LucideIcon> = {
	"down-right": CornerRightDown,
	"down-left": CornerLeftDown,
	"up-right": CornerRightUp,
	"up-left": CornerLeftUp,
};

/** A lightweight text callout on the canvas, optionally with a directional arrow. */
export function AnnotationNode({ data }: NodeProps) {
	const { label, arrow = "none", opacity = 1 } = data as AnnotationData;
	const Icon = arrow !== "none" ? ARROW_ICON[arrow] : null;

	return (
		<div
			className="pointer-events-none flex items-end gap-1 whitespace-nowrap"
			style={{ opacity, transition: "opacity 0.3s ease" }}
		>
			<span className="text-[11px] leading-tight font-medium text-gray-500">{label}</span>
			{Icon && <Icon size={12} className="shrink-0 text-gray-400" />}
		</div>
	);
}
