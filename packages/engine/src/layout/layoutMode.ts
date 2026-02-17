/** Layout editing mode — set via `StoreConfig.layoutMode` at initialization. */
export let LAYOUT_MODE = false;

/** Called by createEngineStore / initStore to configure layout mode. */
export function setLayoutMode(enabled: boolean): void {
	LAYOUT_MODE = enabled;
}
