export const nodePositions: Record<string, { x: number; y: number }> = {
	connect: { x: 96, y: 206 },
	explore: { x: 416, y: 206 },
	"deep-dive": { x: 800, y: 102 },
	recommend: { x: 1104, y: 102 },
	notify: { x: 1408, y: 92 },
	"quick-win": { x: 800, y: 302 },
	"apply-fix": { x: 1120, y: 307 },
	showcase: { x: 800, y: 478 },
};

export const annotationPositions: Record<string, { x: number; y: number }> = {
	"ann-analysis": { x: 752, y: 25 },
	"ann-quick-win": { x: 768, y: 265 },
	"ann-showcase": { x: 768, y: 457 },
};

export const groupBounds: Record<string, { x: number; y: number; width: number; height: number }> = {
	analysis: { x: 768, y: 49, width: 911, height: 190 },
};
