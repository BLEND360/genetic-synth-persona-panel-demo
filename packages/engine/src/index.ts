// @blend/cinematic-engine — Public API

// ── Primary API (most consumers need only these) ──────────────────
export { CinematicCanvas } from "./CinematicCanvas";
export type { CameraSlice } from "./camera/types";
// ── Power-user: individual components (prefer CinematicCanvas) ───
export { useViewportController } from "./camera/useViewportController";
export { AnimatedEdge } from "./components/canvas/AnimatedEdge";
export { AnnotationNode } from "./components/canvas/AnnotationNode";
export { BaseNode } from "./components/canvas/BaseNode";
export { defaultEdgeTypes } from "./components/canvas/defaultEdgeTypes";
export { GroupNode } from "./components/canvas/GroupNode";
export { IntegrationNode } from "./components/canvas/IntegrationNode";
export { NodeIcon } from "./components/canvas/NodeIcon";
export { NotificationNode } from "./components/canvas/NotificationNode";
export { WorkflowCanvas } from "./components/canvas/WorkflowCanvas";
export { DevShortcuts } from "./components/chrome/DevShortcuts";
export { LayoutToast, showLayoutToast } from "./components/chrome/LayoutToast";
export { NarratorBubble } from "./components/chrome/NarratorBubble";
export { PlaybackControls } from "./components/chrome/PlaybackControls";

// ── Registries ────────────────────────────────────────────────────
export type { CardRegistry } from "./components/overlay/CardRegistry";
export { CardRegistryProvider } from "./components/overlay/CardRegistry";
export type { PriorityCardProps } from "./components/overlay/CardStack";
export { CardStack, PriorityCardProvider } from "./components/overlay/CardStack";
export { ContentCard } from "./components/overlay/ContentCard";
export { DetailPanel } from "./components/overlay/DetailPanel";
export { ExecutionCard } from "./components/overlay/ExecutionCard";
export { StepStatusIndicator } from "./components/overlay/StepStatusIndicator";
export { TeamsApprovalCard } from "./components/overlay/TeamsApprovalCard";
export { ThinkingBridge } from "./components/overlay/ThinkingBridge";
export { ChartRenderer } from "./components/renderers/ChartRenderer";
export type { ErdEdgeDef, ErdExportState, ErdPositions, ErdRendererProps } from "./components/renderers/ErdRenderer";
export { ErdRenderer, getErdState } from "./components/renderers/ErdRenderer";
export { ErdHoverProvider, useErdHighlightedHandles } from "./components/renderers/erd/ErdHoverContext";
export type { ErdColumn, ErdNodeData } from "./components/renderers/erd/ErdTableNode";
export { ErdTableNode } from "./components/renderers/erd/ErdTableNode";
export { FormRenderer } from "./components/renderers/FormRenderer";
export { ReasoningRenderer } from "./components/renderers/ReasoningRenderer";
export type { RendererProps, RendererRegistry } from "./components/renderers/RendererRouter";
export { PanelContentRouter, RendererRegistryProvider } from "./components/renderers/RendererRouter";
export { StatsRenderer } from "./components/renderers/StatsRenderer";
export { TableRenderer } from "./components/renderers/TableRenderer";
export type {
	ApprovalPhase,
	ComparisonOptions,
	TeamsMessageRendererProps,
} from "./components/renderers/TeamsMessageRenderer";
export { TeamsMessageAutoRenderer, TeamsMessageRenderer } from "./components/renderers/TeamsMessageRenderer";
// ── Store ─────────────────────────────────────────────────────────
export { createEngineStore, initStore, useEngineStore } from "./core/createStore";
export {
	getActiveGroup,
	getAncestors,
	getConnectedBranch,
	getDescendants,
	getGroupStepIds,
	getRootId,
} from "./core/graphHelpers";
export type { CameraTarget, EngineStore, PlaybackSequenceEntry, StoreConfig } from "./core/storeTypes";
export { definePresentation } from "./definePresentation";
export type { LayoutEditorState } from "./layout/editorState";
export { LayoutEditorProvider, useEditorRestore, useEditorState } from "./layout/editorState";
export { LAYOUT_MODE, setLayoutMode } from "./layout/layoutMode";
export { COMPACT_NODE_H, NODE_H, NODE_W, resolveLayout } from "./layout/resolveLayout";
export type { GroupBounds, LayoutResult, WorkflowNodeData } from "./layout/types";
export { cn } from "./lib/cn";
export { isInputFocused } from "./lib/isInputFocused";
export { useTypewriter } from "./lib/useTypewriter";
export { initPlaybackEngine, usePlaybackEngine } from "./playback/playbackEngine";
export {
	useActiveBranch,
	useActiveStep,
	useIsStepActive,
	useOverlayStep,
	usePlaybackControls,
	useRevealedNodeIds,
	useVisitedStepIds,
} from "./playback/selectors";
export { useKeyboardShortcuts } from "./playback/useKeyboardShortcuts";
export { useSceneState } from "./playback/useSceneState";
export { defaultTheme } from "./theme/defaultTheme";
export {
	BellIcon,
	ChartIcon,
	CircleIcon,
	DatabaseIcon,
	DecisionIcon,
	DiamondIcon,
	LightbulbIcon,
	OptionsIcon,
	PlugIcon,
	SendIcon,
	StarIcon,
	TargetIcon,
} from "./theme/icons";
// ── Theme & icons ─────────────────────────────────────────────────
export { EngineThemeProvider, useEngineTheme } from "./theme/ThemeContext";
export type { CardVariantStyle, EngineTheme, NarratorStyle, NodeStyle } from "./theme/types";
// ── Types ─────────────────────────────────────────────────────────
export type {
	Annotation,
	BuiltinCardConfig,
	BuiltinContent,
	CardConfig,
	ChartContent,
	CustomCardProps,
	FormContent,
	FormField,
	Group,
	PanelContent,
	PlaybackSlice,
	PriorityItem,
	ReasoningContent,
	StatsContent,
	StatsEntry,
	Step,
	TableContent,
	ToolCall,
} from "./types";
