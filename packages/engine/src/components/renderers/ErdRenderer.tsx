import type { Edge, Node, NodeChange, NodeTypes } from "@xyflow/react";
import {
	applyNodeChanges,
	Background,
	BackgroundVariant,
	MarkerType,
	ReactFlow,
	ReactFlowProvider,
	useReactFlow,
} from "@xyflow/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ErdHoverProvider } from "./erd/ErdHoverContext";
import { ErdTableNode } from "./erd/ErdTableNode";

const erdNodeTypes: NodeTypes = {
	erdTable: ErdTableNode,
};

/** Edge definition for the ERD — provided by the consuming app */
export interface ErdEdgeDef {
	edgeId: string;
	sourceNodeId: string;
	targetNodeId: string;
	sourceHandle: string;
	targetHandle: string;
	fk: {
		from: { table: string; column: string };
		to: { table: string; column: string };
	};
}

interface HoveredEdge {
	id: string;
	sourceNode: string;
	sourceHandle: string;
	targetNode: string;
	targetHandle: string;
}

/**
 * Module-level store for the latest ERD layout state.
 * Updated by ErdFlowInner after any drag/viewport change.
 * Read by app-level dev tools (P key export).
 */
let latestState: ErdExportState | null = null;

/** Read the latest ERD state (null if no interaction yet). */
export function getErdState(): ErdExportState | null {
	return latestState;
}

const EMPTY_MAP = new Map<string, string[]>();

/** Positions map keyed by table name (without the "erd-" prefix) */
export type ErdPositions = Record<string, { x: number; y: number }>;

/** Complete ERD layout state: table positions + nested viewport */
export interface ErdExportState {
	positions: ErdPositions;
	viewport: { x: number; y: number; zoom: number };
}

interface ErdFlowInnerProps {
	initialNodes: Node[];
	edgeDefs: ErdEdgeDef[];
	defaultViewport?: { x: number; y: number; zoom: number };
	onStateChange?: (state: ErdExportState) => void;
}

function ErdFlowInner({ initialNodes, edgeDefs, defaultViewport, onStateChange }: ErdFlowInnerProps) {
	const { fitView, getViewport } = useReactFlow();
	const [nodes, setNodes] = useState<Node[]>(initialNodes);
	const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
	const [hoveredEdge, setHoveredEdge] = useState<HoveredEdge | null>(null);

	const onNodesChange = useCallback((changes: NodeChange[]) => setNodes((nds) => applyNodeChanges(changes, nds)), []);

	/** Build and report positions + viewport. Writes to module-level state and optional callback. */
	const reportState = useCallback(() => {
		const positions: ErdPositions = {};
		for (const node of nodes) {
			const tableName = node.id.replace(/^erd-/, "");
			positions[tableName] = { x: Math.round(node.position.x), y: Math.round(node.position.y) };
		}
		const vp = getViewport();
		const state: ErdExportState = {
			positions,
			viewport: { x: Math.round(vp.x), y: Math.round(vp.y), zoom: Math.round(vp.zoom * 100) / 100 },
		};
		latestState = state;
		onStateChange?.(state);
	}, [nodes, onStateChange, getViewport]);

	// Delayed fitView handles the panel animating open from 0 height.
	// Skipped when a defaultViewport is provided (positions are already tuned).
	useEffect(() => {
		if (defaultViewport) return;
		const timer = setTimeout(() => fitView({ padding: 0.02 }), 400);
		return () => clearTimeout(timer);
	}, [fitView, defaultViewport]);

	// Compute edges with CSS classes, arrow markers, and pathOptions
	const edges = useMemo<Edge[]>(() => {
		return edgeDefs.map((def) => {
			const isHighlighted =
				hoveredNodeId !== null && (def.sourceNodeId === hoveredNodeId || def.targetNodeId === hoveredNodeId);
			const isEdgeHovered = hoveredEdge?.id === def.edgeId;

			let markerColor = "#d1d5db";
			if (isHighlighted) {
				markerColor = "#053057";
			} else if (isEdgeHovered) {
				markerColor = "#314550";
			}

			return {
				id: def.edgeId,
				source: def.sourceNodeId,
				target: def.targetNodeId,
				sourceHandle: def.sourceHandle,
				targetHandle: def.targetHandle,
				type: "smoothstep",
				pathOptions: { borderRadius: 16 },
				markerEnd: {
					type: MarkerType.ArrowClosed,
					width: 16,
					height: 16,
					color: markerColor,
				},
				className: isHighlighted ? "erd-edge erd-edge-highlighted" : "erd-edge",
			};
		});
	}, [hoveredNodeId, hoveredEdge, edgeDefs]);

	// Compute highlighted handles map
	const highlightMap = useMemo<Map<string, string[]>>(() => {
		if (!hoveredNodeId && !hoveredEdge) return EMPTY_MAP;

		const handlesByNode = new Map<string, string[]>();

		const addHandle = (nodeId: string, handle: string) => {
			const list = handlesByNode.get(nodeId) ?? [];
			list.push(handle);
			handlesByNode.set(nodeId, list);
		};

		if (hoveredEdge) {
			addHandle(hoveredEdge.sourceNode, `${colFromHandle(hoveredEdge.sourceHandle)}:source`);
			addHandle(hoveredEdge.targetNode, `${colFromHandle(hoveredEdge.targetHandle)}:target`);
		}

		if (hoveredNodeId) {
			for (const def of edgeDefs) {
				if (def.sourceNodeId === hoveredNodeId) {
					addHandle(def.sourceNodeId, `${def.fk.from.column}:source`);
					addHandle(def.targetNodeId, `${def.fk.to.column}:target`);
				}
				if (def.targetNodeId === hoveredNodeId) {
					addHandle(def.targetNodeId, `${def.fk.to.column}:target`);
					addHandle(def.sourceNodeId, `${def.fk.from.column}:source`);
				}
			}
		}

		return handlesByNode;
	}, [hoveredNodeId, hoveredEdge, edgeDefs]);

	const onNodeMouseEnter = useCallback((_: unknown, node: { id: string }) => {
		setHoveredNodeId(node.id);
	}, []);

	const onNodeMouseLeave = useCallback(() => {
		setHoveredNodeId(null);
	}, []);

	const onEdgeMouseEnter = useCallback((_: unknown, edge: Edge) => {
		if (edge.source && edge.sourceHandle && edge.target && edge.targetHandle) {
			setHoveredEdge({
				id: edge.id,
				sourceNode: edge.source,
				sourceHandle: edge.sourceHandle,
				targetNode: edge.target,
				targetHandle: edge.targetHandle,
			});
		}
	}, []);

	const onEdgeMouseLeave = useCallback(() => {
		setHoveredEdge(null);
	}, []);

	return (
		<div className="h-full w-full">
			<ErdHoverProvider value={highlightMap}>
				<ReactFlow
					nodes={nodes}
					edges={edges}
					nodeTypes={erdNodeTypes}
					onNodesChange={onNodesChange}
					onNodeDragStop={reportState}
					onMoveEnd={reportState}
					defaultViewport={defaultViewport}
					fitView={!defaultViewport}
					fitViewOptions={defaultViewport ? undefined : { padding: 0.02 }}
					nodesConnectable={false}
					elementsSelectable={false}
					onNodeMouseEnter={onNodeMouseEnter}
					onNodeMouseLeave={onNodeMouseLeave}
					onEdgeMouseEnter={onEdgeMouseEnter}
					onEdgeMouseLeave={onEdgeMouseLeave}
					proOptions={{ hideAttribution: true }}
				>
					<Background variant={BackgroundVariant.Dots} gap={12} size={0.8} color="#e5e7eb" />
				</ReactFlow>
			</ErdHoverProvider>
		</div>
	);
}

/** Extract column name from a handle ID like "customer_id-left" → "customer_id" */
function colFromHandle(handleId: string): string {
	return handleId.replace(/-(?:left|right)$/, "");
}

export interface ErdRendererProps {
	nodes: Node[];
	edgeDefs: ErdEdgeDef[];
	/** Saved viewport — when provided, skips fitView and uses this instead. */
	defaultViewport?: { x: number; y: number; zoom: number };
	/** Called after a table drag or viewport change, with the full ERD layout state. */
	onStateChange?: (state: ErdExportState) => void;
}

export function ErdRenderer({ nodes, edgeDefs, defaultViewport, onStateChange }: ErdRendererProps) {
	return (
		<ReactFlowProvider>
			<ErdFlowInner
				initialNodes={nodes}
				edgeDefs={edgeDefs}
				defaultViewport={defaultViewport}
				onStateChange={onStateChange}
			/>
		</ReactFlowProvider>
	);
}
