import type { Annotation } from "@blend/cinematic-engine";
import { definePresentation, initStore } from "@blend/cinematic-engine";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { demoGroups } from "@/data/groups";
import { playbackSequence } from "@/data/playbackSequence";
import { annotationPositions, groupBounds, nodePositions } from "@/data/positions";
import { demoGraph } from "@/data/steps";
import "@/index.css";

// Annotations are canvas labels that appear when their referenced step is revealed.
// Position them in layout mode (VITE_LAYOUT_MODE=true), then export with E.
const annotations: Annotation[] = [
	{ id: "ann-analysis", text: "In-depth analysis path", step: "deep-dive", arrow: "down-right" },
	{ id: "ann-quick-win", text: "Low-effort, high-impact fix", step: "quick-win", arrow: "down-right" },
	{
		id: "ann-showcase",
		text: "Create your own custom node and content like this",
		step: "showcase",
		arrow: "down-right",
	},
];

// Validate config at module scope — catches missing nodes/positions early
const config = definePresentation({
	graph: demoGraph,
	positions: { ...nodePositions, ...annotationPositions },
	groups: demoGroups,
	groupBounds,
	pathTransitions: {},
	initialStepId: "connect",
	playbackSequence,
	annotations,
	layoutMode: import.meta.env.VITE_LAYOUT_MODE === "true",
});

// Initialize the store before React renders — injects content-layer data
initStore(config);

// Dynamic import App after store init to avoid import-order issues
async function boot() {
	const { App } = await import("@/app/App");

	const root = document.getElementById("app");
	if (!root) throw new Error("Root element #app not found");

	createRoot(root).render(
		<StrictMode>
			<App />
		</StrictMode>,
	);
}

boot();
