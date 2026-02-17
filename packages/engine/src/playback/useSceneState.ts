import type { Edge, Node } from "@xyflow/react";
import { useMemo } from "react";
import { useEngineStore } from "../core/createStore";
import { getConnectedBranch } from "../core/graphHelpers";
import { LAYOUT_MODE } from "../layout/layoutMode";
import { NODE_H, NODE_W, resolveLayout } from "../layout/resolveLayout";
import type { WorkflowNodeData } from "../layout/types";
import type { Step } from "../types";

/** Padding around revealed children when the group is still growing. */
const GROW_PAD_LEFT = 30;
const GROW_PAD_TOP = 40;
const GROW_PAD_RIGHT = 30;
const GROW_PAD_BOTTOM = 30;

/** Extra height added for nodes with description text (line-clamp-2 at 11px leading-snug). */
const DESC_EXTRA_H = 26;

/** Estimate rendered height for a step node. */
function estimateNodeH(graph: Record<string, Step>, stepId: string): number {
	return graph[stepId]?.description ? NODE_H + DESC_EXTRA_H : NODE_H;
}

export function useSceneState() {
	const activeStepId = useEngineStore((s) => s.activeStepId);
	const visitedStepIds = useEngineStore((s) => s.visitedStepIds);
	const revealedNodeIds = useEngineStore((s) => s.revealedNodeIds);
	const focusedGroup = useEngineStore((s) => s.focusedGroup);
	const graph = useEngineStore((s) => s.graph);
	const positions = useEngineStore((s) => s.positions);
	const groups = useEngineStore((s) => s.groups);
	const groupBounds = useEngineStore((s) => s.groupBounds);
	const annotations = useEngineStore((s) => s.annotations);

	const layout = useMemo(
		() => resolveLayout(graph, positions, groups, groupBounds, annotations),
		[graph, positions, groups, groupBounds, annotations],
	);

	const visitedSet = useMemo(() => new Set(visitedStepIds), [visitedStepIds]);
	const revealedSet = useMemo(() => new Set(revealedNodeIds), [revealedNodeIds]);

	// Derive the set of nodes on the selected branch for opacity computation.
	// Uses graph reachability (ancestors + self + descendants) instead of group identity,
	// so sub-branches within a path are distinguished correctly.
	const branchNodeSet = useMemo<Set<string> | null>(() => {
		if (LAYOUT_MODE) return null;
		const focusId = focusedGroup ?? activeStepId;
		if (!focusId) return null;
		// If focusedGroup is set, find all steps in that group and their connected branches
		if (focusedGroup) {
			const groupSteps = Object.keys(graph).filter((id) => graph[id].group === focusedGroup);
			const combined = new Set<string>();
			for (const id of groupSteps) {
				for (const n of getConnectedBranch(graph, id)) combined.add(n);
			}
			return combined;
		}
		return new Set(getConnectedBranch(graph, activeStepId as string));
	}, [activeStepId, focusedGroup, graph]);

	const nodes = useMemo<Node<WorkflowNodeData>[]>(() => {
		const result: Node<WorkflowNodeData>[] = [];

		// Add group nodes from layout.groups
		for (const group of layout.groups) {
			const groupId = group.id.replace("group:", "");
			const childIds = Object.entries(graph)
				.filter(([, s]) => s.group === groupId)
				.map(([id]) => id);

			// In layout mode show all groups; otherwise only if children are revealed
			const revealedChildren = LAYOUT_MODE ? childIds : childIds.filter((id) => revealedSet.has(id));
			if (revealedChildren.length === 0) continue;

			// Compute group bounds:
			// - With override: tight box around revealed children + padding, clamped within override.
			//   Grows on all 4 sides as children appear. Snaps to exact override when all revealed.
			// - Without override: computed dynamically from revealed children.
			let groupX: number;
			let groupY: number;
			let groupWidth: number;
			let groupHeight: number;
			const hasOverride = !!groupBounds[groupId];

			if (hasOverride) {
				const allRevealed = LAYOUT_MODE || childIds.every((id) => revealedSet.has(id));
				if (allRevealed) {
					// All children visible — use exact override dimensions
					groupX = group.x;
					groupY = group.y;
					groupWidth = group.width;
					groupHeight = group.height;
				} else {
					// Partial reveal — tight box around revealed children, clamped to override
					let minLeft = Infinity;
					let minTop = Infinity;
					let maxRight = -Infinity;
					let maxBottom = -Infinity;
					for (const cid of revealedChildren) {
						const pos = layout.absolutePositions.get(cid);
						if (pos) {
							minLeft = Math.min(minLeft, pos.x);
							minTop = Math.min(minTop, pos.y);
							maxRight = Math.max(maxRight, pos.x + NODE_W);
							maxBottom = Math.max(maxBottom, pos.y + estimateNodeH(graph, cid));
						}
					}

					const overrideRight = group.x + group.width;
					const overrideBottom = group.y + group.height;

					// Position: push toward children but never past override edges
					groupX = Math.max(group.x, minLeft - GROW_PAD_LEFT);
					groupY = Math.max(group.y, minTop - GROW_PAD_TOP);
					// Size: extend to cover children but never past override edges
					const right = Math.min(overrideRight, maxRight + GROW_PAD_RIGHT);
					const bottom = Math.min(overrideBottom, maxBottom + GROW_PAD_BOTTOM);
					groupWidth = right - groupX;
					groupHeight = bottom - groupY;
				}
			} else {
				// No override — fully dynamic from revealed children
				let minLeft = Infinity;
				let minTop = Infinity;
				let maxRight = -Infinity;
				let maxBottom = -Infinity;
				for (const cid of revealedChildren) {
					const pos = layout.absolutePositions.get(cid);
					if (pos) {
						minLeft = Math.min(minLeft, pos.x);
						minTop = Math.min(minTop, pos.y);
						maxRight = Math.max(maxRight, pos.x + NODE_W);
						maxBottom = Math.max(maxBottom, pos.y + estimateNodeH(graph, cid));
					}
				}
				groupX = minLeft - GROW_PAD_LEFT;
				groupY = minTop - GROW_PAD_TOP;
				groupWidth = maxRight - groupX + GROW_PAD_RIGHT;
				groupHeight = maxBottom - groupY + GROW_PAD_BOTTOM;
			}

			const hasAnyChildOnBranch = branchNodeSet ? childIds.some((id) => branchNodeSet.has(id)) : true;
			const groupOpacity = !LAYOUT_MODE && branchNodeSet && !hasAnyChildOnBranch ? 0.3 : 1;

			result.push({
				id: group.id,
				type: "group",
				position: { x: groupX, y: groupY },
				// Top-level width/height so ReactFlow's nodeHasDimensions() returns true
				// immediately (prevents visibility:hidden on unmeasured nodes).
				width: groupWidth,
				height: groupHeight,
				data: { label: group.label, stepType: "setup", group: group.label },
				style: {
					zIndex: -1,
					opacity: groupOpacity,
					transition: "opacity 0.3s ease",
					// Override ReactFlow's default node wrapper styling. The wrapper adds
					// a 1px solid dark border and 3px radius by default. GroupNode renders
					// its own dashed border and background on the inner div.
					border: "none",
					borderRadius: 0,
					background: "transparent",
				},
				draggable: LAYOUT_MODE,
				connectable: false,
				selectable: LAYOUT_MODE,
			});
		}

		// Add step nodes + annotation nodes
		for (const node of layout.nodes) {
			// --- Annotation nodes ---
			if (node.type === "annotation") {
				const annStep = node.data.annotationStep as string;
				const isRevealed = LAYOUT_MODE || revealedSet.has(annStep);

				if (!isRevealed) {
					result.push({ ...node, hidden: true });
					continue;
				}

				// Match opacity to the linked step's branch membership
				const isOnBranch = branchNodeSet ? branchNodeSet.has(annStep) : true;
				const opacity = !LAYOUT_MODE && branchNodeSet && !isOnBranch ? 0.3 : 1;

				result.push({
					...node,
					hidden: false,
					data: { ...node.data, opacity },
					style: { ...node.style, transition: "opacity 0.3s ease", border: "none", borderRadius: 0 },
				});
				continue;
			}

			// --- Step nodes ---
			const isActive = node.id === activeStepId;
			const isVisited = visitedSet.has(node.id);
			const isRevealed = LAYOUT_MODE || revealedSet.has(node.id);

			if (!isRevealed) {
				result.push({ ...node, hidden: true });
				continue;
			}

			const step = graph[node.id];
			const isOnBranch = branchNodeSet ? branchNodeSet.has(node.id) : true;

			const isDimmed = LAYOUT_MODE ? false : !isActive && !isVisited;

			const opacity = !LAYOUT_MODE && branchNodeSet && !isOnBranch ? 0.3 : 1;

			result.push({
				...node,
				hidden: false,
				data: {
					...node.data,
					isActive: LAYOUT_MODE ? false : isActive,
					isDimmed,
					isVisited: LAYOUT_MODE ? false : isVisited,
					opacity,
					description: step?.description,
				},
			});
		}

		return result;
	}, [activeStepId, branchNodeSet, visitedSet, revealedSet, layout, graph, groupBounds]);

	const edges = useMemo<Edge[]>(() => {
		return layout.edges.map((edge) => {
			// Layout mode: show all edges with completed styling (accent color, visible)
			if (LAYOUT_MODE) {
				return { ...edge, hidden: false, data: { ...edge.data, edgeState: "completed" } };
			}

			const sourceRevealed = revealedSet.has(edge.source);
			const targetRevealed = revealedSet.has(edge.target);
			if (!sourceRevealed || !targetRevealed) {
				return { ...edge, hidden: true };
			}

			// No selection: all edges highlighted
			if (!branchNodeSet) {
				return { ...edge, hidden: false, data: { ...edge.data, edgeState: "completed" } };
			}

			// Either endpoint off-branch: inactive (gray, thin)
			const sourceOnBranch = branchNodeSet.has(edge.source);
			const targetOnBranch = branchNodeSet.has(edge.target);
			if (!sourceOnBranch || !targetOnBranch) {
				return { ...edge, hidden: false, data: { ...edge.data, edgeState: "inactive" } };
			}

			// Both endpoints on branch: use visited logic for leading/completed/inactive
			const sourceVisited = visitedSet.has(edge.source);
			const targetVisited = visitedSet.has(edge.target);
			const targetIsActive = edge.target === activeStepId;

			let edgeState: "leading" | "completed" | "inactive" = "inactive";
			if (sourceVisited && targetIsActive) {
				edgeState = "leading";
			} else if (sourceVisited && targetVisited) {
				edgeState = "completed";
			}

			return { ...edge, hidden: false, data: { ...edge.data, edgeState } };
		});
	}, [activeStepId, branchNodeSet, visitedSet, revealedSet, layout]);

	return { nodes, edges, absolutePositions: layout.absolutePositions };
}
