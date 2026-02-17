import type { EdgeTypes, Node, NodeChange, NodeTypes } from "@xyflow/react";
import { applyNodeChanges, Background, BackgroundVariant, ReactFlow, SelectionMode, useReactFlow } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useCallback, useEffect, useRef, useState } from "react";
import { useViewportController } from "../../camera/useViewportController";
import { useEngineStore } from "../../core/createStore";
import {
	LayoutEditorProvider,
	type LayoutEditorState,
	useEditorRestore,
	useEditorState,
} from "../../layout/editorState";
import { LAYOUT_MODE } from "../../layout/layoutMode";
import { COMPACT_NODE_H, NODE_H } from "../../layout/resolveLayout";
import { useDevLayoutExport } from "../../layout/useDevLayoutExport";
import { isInputFocused } from "../../lib/isInputFocused";
import { useSceneState } from "../../playback/useSceneState";

const SNAP_GRID = 16;

/** Snap a node's left-center to the grid, return top-left position. */
function snapCenter(pos: { x: number; y: number }, node: Node): { x: number; y: number } {
	const h = node.measured?.height ?? (node.data?.compact ? COMPACT_NODE_H : NODE_H);
	const cy = pos.y + h / 2;
	return {
		x: Math.round(pos.x / SNAP_GRID) * SNAP_GRID,
		y: Math.round(cy / SNAP_GRID) * SNAP_GRID - h / 2,
	};
}

interface WorkflowCanvasProps {
	nodeTypes: NodeTypes;
	edgeTypes: EdgeTypes;
}

/**
 * Outer shell: wraps with LayoutEditorProvider in layout mode,
 * then delegates to the appropriate inner component.
 */
export function WorkflowCanvas({ nodeTypes, edgeTypes }: WorkflowCanvasProps) {
	if (LAYOUT_MODE) {
		return (
			<LayoutEditorProvider>
				<LayoutModeCanvas nodeTypes={nodeTypes} edgeTypes={edgeTypes} />
			</LayoutEditorProvider>
		);
	}
	return <PlaybackCanvas nodeTypes={nodeTypes} edgeTypes={edgeTypes} />;
}

// ── Playback mode (normal) ───────────────────────────────────────────

function PlaybackCanvas({ nodeTypes, edgeTypes }: WorkflowCanvasProps) {
	const goToStep = useEngineStore((s) => s.goToStep);
	const focusGroup = useEngineStore((s) => s.focusGroup);
	const containerRef = useRef<HTMLDivElement>(null);

	const { nodes, edges, absolutePositions } = useSceneState();
	const { ready } = useViewportController(absolutePositions, containerRef);
	useDevLayoutExport();

	const onNodeClick = useCallback(
		(_event: React.MouseEvent, node: { id: string; type?: string }) => {
			if (node.type === "group") {
				const groupName = node.id.replace("group:", "");
				focusGroup(groupName);
				return;
			}
			goToStep(node.id);
		},
		[goToStep, focusGroup],
	);

	const onPaneClick = useCallback(() => {
		const { playbackMode } = useEngineStore.getState();
		if (playbackMode === "playing") {
			useEngineStore.setState({ focusedGroup: null });
			return;
		}
		useEngineStore.setState({
			activeStepId: null,
			overlayVisible: false,
			cameraTarget: null,
			focusedGroup: null,
		});
	}, []);

	return (
		<div
			ref={containerRef}
			className="h-full w-full transition-opacity duration-300"
			style={{ opacity: ready ? 1 : 0 }}
		>
			<ReactFlow
				nodes={nodes}
				edges={edges}
				nodeTypes={nodeTypes}
				edgeTypes={edgeTypes}
				onNodeClick={onNodeClick}
				onPaneClick={onPaneClick}
				nodesDraggable={false}
				nodesConnectable={false}
				elementsSelectable={false}
				panOnDrag={[0, 2]}
				proOptions={{ hideAttribution: true }}
			>
				<Background variant={BackgroundVariant.Dots} gap={16} size={1} color="#e5e7eb" />
			</ReactFlow>
		</div>
	);
}

// ── Layout editing mode ──────────────────────────────────────────────

interface UndoSnapshot {
	nodes: Node[];
	editorState: LayoutEditorState;
}

function LayoutModeCanvas({ nodeTypes, edgeTypes }: WorkflowCanvasProps) {
	const graph = useEngineStore((s) => s.graph);
	const { getNodes } = useReactFlow();
	const containerRef = useRef<HTMLDivElement>(null);

	const editorState = useEditorState();
	const editorRestore = useEditorRestore();
	const { nodes: sceneNodes, edges, absolutePositions } = useSceneState();
	const { ready } = useViewportController(absolutePositions, containerRef);
	useDevLayoutExport();

	// ── Local node state managed by ReactFlow ────────────────────────
	const [localNodes, setLocalNodes] = useState<Node[]>(sceneNodes);
	const sceneNodesRef = useRef(sceneNodes);

	// Refs for stable snapshot access (avoids stale closures)
	const localNodesRef = useRef(localNodes);
	localNodesRef.current = localNodes;
	const editorStateRef = useRef(editorState);
	editorStateRef.current = editorState;

	// ── Undo stack ───────────────────────────────────────────────────
	const undoStackRef = useRef<UndoSnapshot[]>([]);

	const pushUndo = useCallback(() => {
		undoStackRef.current.push({
			nodes: localNodesRef.current.map((n) => ({ ...n, position: { ...n.position } })),
			editorState: editorStateRef.current,
		});
	}, []);

	const handleUndo = useCallback(() => {
		const snapshot = undoStackRef.current.pop();
		if (!snapshot) return;

		// Restore positions by patching existing nodes (preserve measured dimensions)
		const snapshotById = new Map(snapshot.nodes.map((n) => [n.id, n]));
		setLocalNodes((prev) => {
			const result = prev.map((n) => {
				const old = snapshotById.get(n.id);
				if (!old) return n;
				if (n.position.x === old.position.x && n.position.y === old.position.y) return n;
				return { ...n, position: old.position };
			});
			return result;
		});

		editorRestore(snapshot.editorState);
	}, [editorRestore]);

	// ── Sync semantic scene → local nodes ────────────────────────────
	if (sceneNodes !== sceneNodesRef.current) {
		sceneNodesRef.current = sceneNodes;
		setLocalNodes((prev) => {
			const prevById = new Map(prev.map((n) => [n.id, n]));
			return sceneNodes.map((sn) => {
				const existing = prevById.get(sn.id);
				if (!existing) return sn;
				// Skip merge if semantic data unchanged (preserves reference → avoids measured reset)
				if (
					existing.data === sn.data &&
					existing.type === sn.type &&
					existing.style === sn.style &&
					existing.hidden === sn.hidden
				) {
					return existing;
				}
				return {
					...existing,
					data: sn.data,
					type: sn.type,
					style: sn.style,
					draggable: sn.draggable,
					connectable: sn.connectable,
					selectable: sn.selectable,
					hidden: sn.hidden,
				};
			});
		});
	}

	// Track last known group positions for incremental delta computation
	const lastGroupPosRef = useRef<Record<string, { x: number; y: number }>>({});
	for (const n of localNodes) {
		if (n.id.startsWith("group:") && !lastGroupPosRef.current[n.id]) {
			lastGroupPosRef.current[n.id] = n.position;
		}
	}

	const onNodesChange = useCallback(
		(changes: NodeChange[]) => {
			// Use internal nodes (from getNodes) for measured heights
			const internalNodes = getNodes();
			const nodeById = new Map(internalNodes.map((n) => [n.id, n]));

			// Snap dragged positions by center
			for (const change of changes) {
				if (change.type === "position" && change.position) {
					const node = nodeById.get(change.id);
					if (node) {
						change.position = snapCenter(change.position, node);
					}
				}
			}

			// Group drag propagation: compute child position changes
			const childChanges: NodeChange[] = [];

			const changedIds = new Set<string>();
			for (const change of changes) {
				if (change.type === "position" && change.position) {
					changedIds.add(change.id);
				}
			}

			for (const change of changes) {
				if (change.type === "position" && change.position && change.id.startsWith("group:")) {
					const lastPos = lastGroupPosRef.current[change.id];
					if (lastPos) {
						const dx = change.position.x - lastPos.x;
						const dy = change.position.y - lastPos.y;

						const groupId = change.id.replace("group:", "");
						for (const [stepId, step] of Object.entries(graph)) {
							if (step.group === groupId && !changedIds.has(stepId)) {
								const currentNode = localNodes.find((n) => n.id === stepId);
								if (currentNode) {
									childChanges.push({
										type: "position",
										id: stepId,
										position: {
											x: currentNode.position.x + dx,
											y: currentNode.position.y + dy,
										},
									});
								}
							}
						}
					}
					lastGroupPosRef.current[change.id] = change.position;
				}
			}

			setLocalNodes((nds) => applyNodeChanges([...changes, ...childChanges], nds));
		},
		[graph, localNodes, getNodes],
	);

	// Snapshot at drag start for undo
	const onNodeDragStart = useCallback(() => {
		pushUndo();
	}, [pushUndo]);

	// ── Keyboard shortcuts ───────────────────────────────────────────
	// Store handlers in refs so the effect closure always calls the latest version.
	const handleUndoRef = useRef(handleUndo);
	handleUndoRef.current = handleUndo;
	const pushUndoRef = useRef(pushUndo);
	pushUndoRef.current = pushUndo;

	useEffect(() => {
		function handleKeyDown(e: KeyboardEvent) {
			const mod = e.ctrlKey || e.metaKey;

			// Cmd/Ctrl+Z: undo
			if (mod && e.key === "z" && !e.shiftKey) {
				if (isInputFocused(e)) return;
				e.preventDefault();
				e.stopPropagation();
				handleUndoRef.current();
			}
		}

		document.addEventListener("keydown", handleKeyDown, true);
		return () => document.removeEventListener("keydown", handleKeyDown, true);
	}, []);

	return (
		<div
			ref={containerRef}
			className="layout-mode h-full w-full transition-opacity duration-300"
			style={{ opacity: ready ? 1 : 0 }}
		>
			<ReactFlow
				nodes={localNodes}
				edges={edges}
				nodeTypes={nodeTypes}
				edgeTypes={edgeTypes}
				onNodesChange={onNodesChange}
				onNodeDragStart={onNodeDragStart}
				nodesDraggable
				nodesConnectable={false}
				elementsSelectable
				selectionOnDrag
				selectionMode={SelectionMode.Partial}
				panOnDrag={[1, 2]}
				proOptions={{ hideAttribution: true }}
			>
				<Background variant={BackgroundVariant.Cross} gap={16} size={6} color="#d1d5db" />
			</ReactFlow>
		</div>
	);
}
