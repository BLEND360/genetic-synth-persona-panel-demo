import { useEffect } from "react";
import { showLayoutToast } from "../components/chrome/LayoutToast";
import { getErdState } from "../components/renderers/ErdRenderer";
import { isInputFocused } from "../lib/isInputFocused";
import { useIsErdPanelOpen } from "../playback/useIsErdPanelOpen";
import { LAYOUT_MODE } from "./layoutMode";

/**
 * Dev-only: P key exports current ERD layout (positions + viewport) to clipboard.
 * Only fires when the detail panel is open and showing schema content.
 */
export function useErdPositionExport(): void {
	const isErdOpen = useIsErdPanelOpen();

	useEffect(() => {
		if (LAYOUT_MODE || !isErdOpen) return;

		function handleKey(e: KeyboardEvent) {
			if (isInputFocused(e)) return;
			if (e.key.toLowerCase() !== "p" || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
			e.preventDefault();

			const state = getErdState();
			if (!state) {
				showLayoutToast("No ERD state yet — interact with the diagram first");
				return;
			}

			const formatted = formatErdExport(state.positions, state.viewport);
			navigator.clipboard.writeText(formatted).then(
				() => showLayoutToast("ERD layout exported to clipboard"),
				() => showLayoutToast("Clipboard write failed — copy from console"),
			);
			console.log(`// ERD layout → src/components/panels/renderers/erd/erdLayout.ts\n${formatted}`);
		}

		window.addEventListener("keydown", handleKey);
		return () => window.removeEventListener("keydown", handleKey);
	}, [isErdOpen]);
}

/** Format positions + viewport as TypeScript ready to paste into erdLayout.ts. */
function formatErdExport(
	positions: Record<string, { x: number; y: number }>,
	viewport: { x: number; y: number; zoom: number },
): string {
	const posEntries = Object.entries(positions)
		.sort(([a], [b]) => a.localeCompare(b))
		.map(([name, { x, y }]) => `\t${name}: { x: ${x}, y: ${y} },`)
		.join("\n");

	return [
		`const TABLE_POSITIONS: Record<string, { x: number; y: number }> = {`,
		posEntries,
		`};`,
		``,
		`const DEFAULT_VIEWPORT = { x: ${viewport.x}, y: ${viewport.y}, zoom: ${viewport.zoom} };`,
	].join("\n");
}
