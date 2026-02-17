// --- Store slice ---

export interface CameraSlice {
	overlayAnchor: { x: number; y: number } | null;
	overlayVisible: boolean;

	setOverlayAnchor: (pos: { x: number; y: number } | null) => void;
	openOverlay: () => void;
	closeOverlay: () => void;
}
