import type { FC } from "react";

export interface NodeStyle {
	border: string;
	bg: string;
	badge: string;
	iconColor: string;
	glowColor: string;
	glowAlpha: string;
}

export interface CardVariantStyle {
	bg: string;
	border: string;
	headerColor: string;
}

export interface NarratorStyle {
	background: string;
	iconGradient: string;
	iconShadow: string;
}

export interface EngineTheme {
	nodeStyles: Record<string, NodeStyle>;
	nodeLabels: Record<string, string>;
	nodeIcons: Record<string, FC<{ className?: string }>>;
	cardVariants: Record<string, CardVariantStyle>;
	narrator: NarratorStyle;
	defaultNodeStyle: NodeStyle;
	defaultCardVariant: CardVariantStyle;
}
