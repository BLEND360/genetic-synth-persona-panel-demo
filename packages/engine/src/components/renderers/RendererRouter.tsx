import type { Node } from "@xyflow/react";
import type { ComponentType } from "react";
import { createContext, useContext } from "react";
import type { PanelContent } from "../../types";
import { ChartRenderer } from "./ChartRenderer";
import type { ErdEdgeDef } from "./ErdRenderer";
import { ErdRenderer } from "./ErdRenderer";
import { FormRenderer } from "./FormRenderer";
import { ReasoningRenderer } from "./ReasoningRenderer";
import { StatsRenderer } from "./StatsRenderer";
import { TableRenderer } from "./TableRenderer";

/** Props that custom renderers receive */
export interface RendererProps {
	content: PanelContent;
	onComplete?: () => void;
}

/**
 * Registry of custom panel content renderers.
 * Key = PanelContent.type string, value = React component.
 */
export type RendererRegistry = Record<string, ComponentType<RendererProps>>;

const RendererRegistryContext = createContext<RendererRegistry>({});

/** Wrap your app in this to register domain-specific renderers (pql, schema, etc.) */
export const RendererRegistryProvider = RendererRegistryContext.Provider;

interface PanelContentRouterProps {
	content: PanelContent;
	onComplete?: () => void;
}

export function PanelContentRouter({ content, onComplete }: PanelContentRouterProps) {
	const customRenderers = useContext(RendererRegistryContext);

	// Check custom registry first — allows overriding builtins
	const CustomRenderer = customRenderers[content.type];
	if (CustomRenderer) {
		return <CustomRenderer content={content} onComplete={onComplete} />;
	}

	// Builtin renderers
	switch (content.type) {
		case "table":
			return <TableRenderer columns={content.columns as string[]} rows={content.rows as Record<string, unknown>[]} />;
		case "chart":
			return (
				<ChartRenderer chartType={content.chartType as "bar" | "line" | "area"} data={content.data as unknown[]} />
			);
		case "reasoning":
			return <ReasoningRenderer text={content.text as string} onComplete={onComplete} />;
		case "stats":
			return <StatsRenderer entries={content.entries as { label: string; value: string }[]} />;
		case "form":
			return <FormRenderer fields={content.fields as { label: string; value: string }[]} />;
		case "schema":
			return (
				<ErdRenderer
					nodes={content.nodes as Node[]}
					edgeDefs={content.edgeDefs as ErdEdgeDef[]}
					defaultViewport={content.defaultViewport as { x: number; y: number; zoom: number } | undefined}
				/>
			);
		default:
			return <div className="text-sm text-gray-500">Unknown content type: {content.type}</div>;
	}
}
