import type { Group } from "@blend/cinematic-engine";

/**
 * Central group definitions. Steps reference these keys via `step.group`.
 *
 * Groups organize branching paths visually on the canvas. Each group gets
 * a labeled background region. Group visual bounds are stored separately
 * in `src/data/positions.ts` as `groupBounds`.
 */
export const demoGroups: Record<string, Group> = {
	analysis: { id: "analysis", label: "Deep Analysis" },
};
