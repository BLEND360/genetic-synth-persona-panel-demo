import type { CardRegistry, EngineTheme, RendererRegistry } from "@blend/cinematic-engine";
import { CinematicCanvas, DiamondIcon, defaultTheme, TeamsApprovalCard } from "@blend/cinematic-engine";
import { MainLayout } from "@/components/layout/MainLayout";
import { HighlightCard } from "@/components/overlay/HighlightCard";
import { CustomRenderer } from "@/components/renderers/CustomRenderer";
import { nodeTypes } from "@/components/workflow/nodes/nodeTypes";

const appRenderers: RendererRegistry = {
	custom: CustomRenderer,
};

const appCards: CardRegistry = {
	teamsApproval: TeamsApprovalCard,
	highlight: HighlightCard,
};

const appTheme: Partial<EngineTheme> = {
	cardVariants: {
		...defaultTheme.cardVariants,
		highlight: {
			bg: "bg-purple-50/50",
			border: "border-purple-200",
			headerColor: "text-purple-700",
		},
	},
	nodeStyles: {
		...defaultTheme.nodeStyles,
		custom: {
			border: "border-pink-300",
			bg: "bg-pink-50",
			badge: "bg-pink-100 text-pink-700",
			iconColor: "text-pink-500",
			glowColor: "rgba(236,72,153,0.5)",
			glowAlpha: "rgba(236,72,153,0.2)",
		},
	},
	nodeLabels: {
		...defaultTheme.nodeLabels,
		custom: "Custom",
	},
	nodeIcons: {
		...defaultTheme.nodeIcons,
		custom: DiamondIcon,
	},
};

export function App() {
	return (
		<MainLayout>
			<CinematicCanvas nodeTypes={nodeTypes} theme={appTheme} renderers={appRenderers} cards={appCards} />
		</MainLayout>
	);
}
