import type { EdgeTypes, NodeTypes } from "@xyflow/react";
import { ReactFlowProvider } from "@xyflow/react";
import { useEffect, useMemo, useState } from "react";
import { defaultEdgeTypes } from "./components/canvas/defaultEdgeTypes";
import { WorkflowCanvas } from "./components/canvas/WorkflowCanvas";
import { DevShortcuts } from "./components/chrome/DevShortcuts";
import { LayoutToast } from "./components/chrome/LayoutToast";
import { NarratorBubble } from "./components/chrome/NarratorBubble";
import type { CardRegistry } from "./components/overlay/CardRegistry";
import { CardRegistryProvider } from "./components/overlay/CardRegistry";
import { DetailPanel } from "./components/overlay/DetailPanel";
import type { RendererRegistry } from "./components/renderers/RendererRouter";
import { RendererRegistryProvider } from "./components/renderers/RendererRouter";
import { LAYOUT_MODE, setLayoutMode } from "./layout/layoutMode";
import { useErdPositionExport } from "./layout/useErdPositionExport";
import { isInputFocused } from "./lib/isInputFocused";
import { usePlaybackEngine } from "./playback/playbackEngine";
import { useKeyboardShortcuts } from "./playback/useKeyboardShortcuts";
import { defaultTheme } from "./theme/defaultTheme";
import { EngineThemeProvider } from "./theme/ThemeContext";
import type { EngineTheme } from "./theme/types";

const isDev = typeof import.meta !== "undefined" && import.meta.env?.DEV;

interface CinematicCanvasProps {
	nodeTypes: NodeTypes;
	/** Override default edge types. Default: `{ animated: AnimatedEdge }` */
	edgeTypes?: EdgeTypes;
	/** Override default theme values. Merged shallowly with defaultTheme. */
	theme?: Partial<EngineTheme>;
	/** Custom content renderers (table, chart, custom types). */
	renderers?: RendererRegistry;
	/** Custom card renderers (pql, etc.). */
	cards?: CardRegistry;
	/** Show the narrator bubble. Default: true */
	showNarrator?: boolean;
	/** Show the detail panel. Default: true */
	showOverlay?: boolean;
}

/**
 * All-in-one cinematic presentation canvas.
 *
 * Composes providers, canvas, narrator, overlay, keyboard shortcuts,
 * and dev tools into a single component. The store must be initialized
 * via `initStore()` before this component mounts.
 *
 * For advanced use cases, import individual components from the package instead.
 */
export function CinematicCanvas({
	nodeTypes,
	edgeTypes = defaultEdgeTypes,
	theme,
	renderers = {},
	cards = {},
	showNarrator = true,
	showOverlay = true,
}: CinematicCanvasProps) {
	const [mountKey, setMountKey] = useState(0);
	const [isLayout, setIsLayout] = useState(LAYOUT_MODE);

	// Dev mode: L key toggles layout mode at runtime (no server restart needed)
	useEffect(() => {
		if (!isDev) return;
		function handleKey(e: KeyboardEvent) {
			if (isInputFocused(e)) return;
			if (e.key.toLowerCase() !== "l" || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
			e.preventDefault();
			const next = !LAYOUT_MODE;
			setLayoutMode(next);
			setIsLayout(next);
			setMountKey((k) => k + 1);
		}
		window.addEventListener("keydown", handleKey);
		return () => window.removeEventListener("keydown", handleKey);
	}, []);

	// Merge user theme with defaults
	const mergedTheme = useMemo<EngineTheme>(() => {
		if (!theme) return defaultTheme;
		return {
			...defaultTheme,
			...theme,
			nodeStyles: { ...defaultTheme.nodeStyles, ...theme.nodeStyles },
			nodeLabels: { ...defaultTheme.nodeLabels, ...theme.nodeLabels },
			nodeIcons: { ...defaultTheme.nodeIcons, ...theme.nodeIcons },
			cardVariants: { ...defaultTheme.cardVariants, ...theme.cardVariants },
			narrator: { ...defaultTheme.narrator, ...theme.narrator },
		};
	}, [theme]);

	return (
		<ReactFlowProvider>
			<EngineThemeProvider value={mergedTheme}>
				<RendererRegistryProvider value={renderers}>
					<CardRegistryProvider value={cards}>
						<CinematicCanvasInner
							key={mountKey}
							nodeTypes={nodeTypes}
							edgeTypes={edgeTypes}
							showNarrator={showNarrator}
							showOverlay={showOverlay}
						/>
						{isDev && <DevShortcuts isLayoutMode={isLayout} />}
						{isDev && <LayoutToast />}
					</CardRegistryProvider>
				</RendererRegistryProvider>
			</EngineThemeProvider>
		</ReactFlowProvider>
	);
}

/** Inner component that remounts when layout mode toggles (via key change). */
function CinematicCanvasInner({
	nodeTypes,
	edgeTypes,
	showNarrator,
	showOverlay,
}: {
	nodeTypes: NodeTypes;
	edgeTypes: EdgeTypes;
	showNarrator: boolean;
	showOverlay: boolean;
}) {
	usePlaybackEngine(!LAYOUT_MODE);
	useKeyboardShortcuts(!LAYOUT_MODE);
	useErdPositionExport();

	return (
		<div className="relative h-full w-full">
			<WorkflowCanvas nodeTypes={nodeTypes} edgeTypes={edgeTypes} />
			{!LAYOUT_MODE && showNarrator && <NarratorBubble />}
			{!LAYOUT_MODE && showOverlay && <DetailPanel />}
		</div>
	);
}
