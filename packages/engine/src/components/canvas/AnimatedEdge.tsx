import { BaseEdge, type EdgeProps, getSmoothStepPath } from "@xyflow/react";

export function AnimatedEdge({
	sourceX,
	sourceY,
	targetX,
	targetY,
	sourcePosition,
	targetPosition,
	data,
	id,
}: EdgeProps) {
	const edgeState = (data as Record<string, unknown>)?.edgeState as "leading" | "completed" | "inactive" | undefined;

	const [edgePath] = getSmoothStepPath({
		sourceX,
		sourceY,
		targetX,
		targetY,
		sourcePosition,
		targetPosition,
	});

	const isLeading = edgeState === "leading";
	const isCompleted = edgeState === "completed";
	const isActive = isLeading || isCompleted;

	return (
		<BaseEdge
			id={id}
			path={edgePath}
			style={{
				stroke: isActive ? "var(--color-accent)" : "#D1D5DB",
				strokeWidth: isLeading ? 2.5 : isCompleted ? 2 : 1,
				strokeDasharray: isLeading ? "6 4" : undefined,
				opacity: isCompleted ? 0.7 : isLeading ? 1 : 0.5,
				animation: isLeading ? "marchingAnts 0.6s linear infinite" : undefined,
				transition: "stroke 0.4s ease, stroke-width 0.4s ease, opacity 0.4s ease",
			}}
		/>
	);
}
