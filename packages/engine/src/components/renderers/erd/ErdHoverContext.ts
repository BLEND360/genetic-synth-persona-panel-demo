import { createContext, useContext } from "react";

/** Map from node ID → list of highlighted handle keys (e.g. "customer_id:source") */
const ErdHoverContext = createContext<Map<string, string[]>>(new Map());

export const ErdHoverProvider = ErdHoverContext.Provider;

const EMPTY: string[] = [];

export function useErdHighlightedHandles(nodeId: string): string[] {
	const map = useContext(ErdHoverContext);
	return map.get(nodeId) ?? EMPTY;
}
