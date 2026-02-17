import { useReactFlow } from "@xyflow/react";
import { useEffect } from "react";
import { showLayoutToast } from "../components/chrome/LayoutToast";
import { isInputFocused } from "../lib/isInputFocused";
import { LAYOUT_MODE } from "./layoutMode";

/** Layout mode: press E to export positions + group bounds to clipboard. */
export function useDevLayoutExport(): void {
	const { getNodes } = useReactFlow();

	useEffect(() => {
		if (!LAYOUT_MODE) return;

		function handleKeyDown(e: KeyboardEvent) {
			if (isInputFocused(e)) return;

			if (e.key.toLowerCase() !== "e" || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
			e.preventDefault();

			const nodes = getNodes();

			const positions: Record<string, { x: number; y: number }> = {};
			const annPositions: Record<string, { x: number; y: number }> = {};
			const bounds: Record<string, { x: number; y: number; width: number; height: number }> = {};

			for (const node of nodes) {
				if (node.type === "group") {
					const w = node.measured?.width ?? (node.width as number | undefined) ?? (node.style?.width as number) ?? 0;
					const h = node.measured?.height ?? (node.height as number | undefined) ?? (node.style?.height as number) ?? 0;
					const groupId = node.id.replace("group:", "");
					bounds[groupId] = {
						x: Math.round(node.position.x),
						y: Math.round(node.position.y),
						width: Math.round(w),
						height: Math.round(h),
					};
					continue;
				}
				if (node.type === "annotation") {
					annPositions[node.id] = {
						x: Math.round(node.position.x),
						y: Math.round(node.position.y),
					};
					continue;
				}
				positions[node.id] = {
					x: Math.round(node.position.x),
					y: Math.round(node.position.y),
				};
			}

			let output = `export const nodePositions: Record<string, { x: number; y: number }> = ${JSON.stringify(positions, null, "\t")};`;

			if (Object.keys(annPositions).length > 0) {
				output += `\n\nexport const annotationPositions: Record<string, { x: number; y: number }> = ${JSON.stringify(annPositions, null, "\t")};`;
			}

			if (Object.keys(bounds).length > 0) {
				output += `\n\nexport const groupBounds: Record<string, { x: number; y: number; width: number; height: number }> = ${JSON.stringify(bounds, null, "\t")};`;
			}

			console.log("// Layout → src/data/positions.ts");
			console.log(output);

			navigator.clipboard.writeText(output).then(
				() => showLayoutToast("Layout exported to clipboard"),
				() => showLayoutToast("Clipboard write failed — copy from console"),
			);
		}

		document.addEventListener("keydown", handleKeyDown, true);
		return () => document.removeEventListener("keydown", handleKeyDown, true);
	}, [getNodes]);
}
