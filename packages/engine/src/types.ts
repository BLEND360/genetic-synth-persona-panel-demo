import type { CameraTarget } from "./core/storeTypes";
import type { NodeStyle } from "./theme/types";

// --- Group definition ---

export interface Group {
	id: string;
	label: string;
	description?: string;
}

// --- Step types ---

export interface Step {
	id: string;
	type: string;
	label: string;
	description: string;

	// Graph structure
	next: string[];
	group?: string;

	// Content
	cards: CardConfig[];

	// Timing (defaults: cardRevealDelay=800, postContentPause=3000)
	cardRevealDelay?: number;
	postContentPause?: number;

	// Panel width override in pixels (default: heuristic)
	panelWidth?: number;

	// Per-step node style override (merges over theme defaults)
	nodeStyle?: Partial<NodeStyle>;

	// Narrator voiceover
	narrator: string;
}

// --- Card types ---

export interface ToolCall {
	id: string;
	name: string;
	description: string;
	result?: PanelContent;
}

export interface PriorityItem {
	path: string;
	title: string;
	description: string;
	color?: string;
}

/** Builtin card types — closed union for type-safe narrowing in CardStack. */
export type BuiltinCardConfig =
	| { type: "thinking"; text: string }
	| { type: "observation"; title?: string; icon?: string; height?: number; content: PanelContent }
	| { type: "result"; title?: string; icon?: string; height?: number; content: PanelContent }
	| { type: "execution"; title?: string; icon?: string; calls: ToolCall[] }
	| { type: "outcome"; title?: string; icon?: string; content: PanelContent }
	| { type: "priority"; priorities: PriorityItem[] };

/**
 * Any card config — accepts both builtin and custom card types.
 * Custom cards are handled by the CardRegistryProvider at runtime.
 * Use `BuiltinCardConfig` when you need to narrow on known types.
 */
export type CardConfig = BuiltinCardConfig | { type: string; [key: string]: unknown };

/**
 * Props that custom card renderers receive.
 * `card` is a loose record since custom cards define their own schema.
 * Access fields directly: `card.title`, `card.content`, etc.
 */
export interface CustomCardProps {
	card: { type: string; [key: string]: unknown };
	onComplete?: () => void;
}

// --- Builtin panel content types ---

export interface TableContent {
	type: "table";
	columns: string[];
	rows: Record<string, unknown>[];
}

export interface ChartContent {
	type: "chart";
	chartType: "bar" | "line" | "area" | "scatter";
	data: unknown[];
}

export interface StatsEntry {
	label: string;
	value: string;
	trend?: "up" | "down" | "flat";
	trendValue?: string;
	status?: "good" | "warn" | "critical";
	subtitle?: string;
}

export interface StatsContent {
	type: "stats";
	entries: StatsEntry[];
}

export interface ReasoningContent {
	type: "reasoning";
	text: string;
}

export interface FormField {
	label: string;
	value: string;
}

export interface FormContent {
	type: "form";
	fields: FormField[];
}

export type BuiltinContent = TableContent | ChartContent | StatsContent | ReasoningContent | FormContent;

/**
 * Panel content — either a builtin type or a custom type handled by the renderer registry.
 * The `type` field is looked up in the renderer registry.
 */
export type PanelContent = BuiltinContent | { type: string; [key: string]: unknown };

// --- Annotation ---

export interface Annotation {
	id: string;
	/** Text content displayed on the canvas. */
	text: string;
	/** Step ID this annotation is tied to — revealed when this step is revealed. */
	step: string;
	/** Arrow direction pointing toward the annotated element. */
	arrow?: "down-right" | "down-left" | "up-right" | "up-left" | "none";
}

// --- Store slice ---

export interface PlaybackSlice {
	activeStepId: string | null;
	visitedStepIds: string[];
	revealedNodeIds: string[];
	playbackMode: "idle" | "playing" | "paused";
	speed: number;
	cardsRevealed: boolean;
	isRevisit: boolean;

	/** Current position in the playback sequence (null = before first entry). */
	seqCursor: number | null;
	/** Index of last processed sequence entry for reveals. Monotonically increasing. */
	revealWatermark: number;
	/** Active camera target derived from current sequence entry. */
	cameraTarget: CameraTarget | null;

	play: () => void;
	pause: () => void;
	setSpeed: (speed: number) => void;
	advanceToNext: () => void;
	goToPrev: () => void;
	goToStep: (stepId: string) => void;
	goToStart: () => void;
	goToEnd: () => void;
	focusGroup: (groupName: string) => void;
	focusedGroup: string | null;
	markCardsRevealed: () => void;
}
