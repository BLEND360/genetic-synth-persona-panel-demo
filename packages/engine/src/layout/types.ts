import type { Edge, Node } from "@xyflow/react";
import type { NodeStyle } from "../theme/types";

export interface WorkflowNodeData {
	label: string;
	stepType: string;
	group?: string;
	isActive?: boolean;
	isDimmed?: boolean;
	isVisited?: boolean;
	opacity?: number;
	description?: string;
	nodeStyle?: Partial<NodeStyle>;
	[key: string]: unknown;
}

export interface GroupBounds {
	id: string;
	label: string;
	x: number;
	y: number;
	width: number;
	height: number;
}

export interface LayoutResult {
	nodes: Node<WorkflowNodeData>[];
	edges: Edge[];
	groups: GroupBounds[];
	absolutePositions: Map<string, { x: number; y: number }>;
}
