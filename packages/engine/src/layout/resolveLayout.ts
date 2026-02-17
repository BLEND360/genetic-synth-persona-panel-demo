import type { Edge, Node } from "@xyflow/react";
import type { Annotation, Group, Step } from "../types";
import type { GroupBounds, LayoutResult, WorkflowNodeData } from "./types";

export type { GroupBounds, LayoutResult, WorkflowNodeData } from "./types";

export const NODE_W = 280;
export const NODE_H = 70;
export const COMPACT_NODE_H = 44;
const GROUP_PAD_X = 60;
const GROUP_PAD_Y = 50;
const GROUP_PAD_TOP = 40;

export function resolveLayout(
	graph: Record<string, Step>,
	positions: Record<string, { x: number; y: number }>,
	groupDefs: Record<string, Group>,
	groupBounds?: Record<string, { x: number; y: number; width: number; height: number }>,
	annotations?: Annotation[],
): LayoutResult {
	const nodes: Node<WorkflowNodeData>[] = [];
	const edges: Edge[] = [];
	const absolutePositions = new Map<string, { x: number; y: number }>();

	for (const [id, step] of Object.entries(graph)) {
		const pos = positions[id] ?? { x: 0, y: 0 };
		absolutePositions.set(id, pos);

		nodes.push({
			id,
			type: step.type,
			position: pos,
			data: {
				label: step.label,
				stepType: step.type,
				group: step.group,
				description: step.description,
				compact: !step.description,
				...(step.nodeStyle && { nodeStyle: step.nodeStyle }),
			},
			connectable: false,
		});

		for (const target of step.next) {
			edges.push({
				id: `${id}->${target}`,
				source: id,
				target,
				type: "animated",
			});
		}
	}

	// Compute group bounding boxes
	const groups: GroupBounds[] = [];
	{
		const groupMap = new Map<string, { stepIds: string[] }>();
		for (const [id, step] of Object.entries(graph)) {
			if (!step.group) continue;
			if (!groupMap.has(step.group)) groupMap.set(step.group, { stepIds: [] });
			groupMap.get(step.group)?.stepIds.push(id);
		}

		for (const [key, { stepIds }] of groupMap) {
			const def = groupDefs[key];
			const label = def?.label ?? key;
			const bounds = groupBounds?.[key];
			if (bounds) {
				groups.push({ id: `group:${key}`, label, ...bounds });
				continue;
			}

			let minX = Infinity;
			let minY = Infinity;
			let maxX = -Infinity;
			let maxY = -Infinity;
			for (const sid of stepIds) {
				const pos = absolutePositions.get(sid);
				if (!pos) continue;
				minX = Math.min(minX, pos.x);
				minY = Math.min(minY, pos.y);
				maxX = Math.max(maxX, pos.x + NODE_W);
				maxY = Math.max(maxY, pos.y + NODE_H);
			}
			if (minX === Infinity) continue;

			groups.push({
				id: `group:${key}`,
				label,
				x: minX - GROUP_PAD_X / 2,
				y: minY - GROUP_PAD_TOP,
				width: maxX - minX + GROUP_PAD_X,
				height: maxY - minY + GROUP_PAD_Y + GROUP_PAD_TOP,
			});
		}
	}

	// Add annotation nodes
	if (annotations) {
		for (const ann of annotations) {
			const pos = positions[ann.id] ?? { x: 0, y: 0 };
			nodes.push({
				id: ann.id,
				type: "annotation",
				position: pos,
				data: {
					label: ann.text,
					stepType: "annotation",
					annotationStep: ann.step,
					arrow: ann.arrow ?? "none",
				},
				connectable: false,
			});
		}
	}

	return { nodes, edges, groups, absolutePositions };
}
