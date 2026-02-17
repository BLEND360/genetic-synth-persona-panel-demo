import type { ComponentType } from "react";
import { createContext, useContext } from "react";
import type { CustomCardProps } from "../../types";

/** Registry of custom card renderers. Key = CardConfig.type, value = React component. */
export type CardRegistry = Record<string, ComponentType<CustomCardProps>>;

const CardRegistryContext = createContext<CardRegistry>({});

/** Wrap your app in this to register custom card types (pql, etc.) */
export const CardRegistryProvider = CardRegistryContext.Provider;

export function useCardRegistry(): CardRegistry {
	return useContext(CardRegistryContext);
}
