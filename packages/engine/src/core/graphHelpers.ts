import type { Step } from "../types";

/**
 * Pure graph helpers that operate on any Step graph.
 * Each takes the graph as its first parameter — no module-level state.
 */

/** Find the root node (the one not targeted by any other node's `next`). */
export function getRootId(graph: Record<string, Step>): string {
	const targets = new Set(Object.values(graph).flatMap((s) => s.next));
	const rootId = Object.keys(graph).find((id) => !targets.has(id));
	if (!rootId) throw new Error("No root node found in demo graph");
	return rootId;
}

/** Collect all ancestor IDs of `stepId` by walking parent edges. */
export function getAncestors(graph: Record<string, Step>, stepId: string): string[] {
	const parents = new Map<string, string[]>();
	for (const [id, step] of Object.entries(graph)) {
		for (const next of step.next) {
			if (!parents.has(next)) parents.set(next, []);
			parents.get(next)?.push(id);
		}
	}
	const visited = new Set<string>();
	const queue = [stepId];
	while (queue.length > 0) {
		const current = queue.pop();
		if (!current) break;
		if (visited.has(current)) continue;
		visited.add(current);
		for (const parent of parents.get(current) ?? []) {
			queue.push(parent);
		}
	}
	visited.delete(stepId);
	return [...visited];
}

/** Find the group of a step, or walk ancestors to find the nearest group. */
export function getActiveGroup(graph: Record<string, Step>, stepId: string): string | undefined {
	const step = graph[stepId];
	if (step?.group) return step.group;
	for (const ancestorId of getAncestors(graph, stepId)) {
		const ancestor = graph[ancestorId];
		if (ancestor?.group) return ancestor.group;
	}
	return undefined;
}

/** Collect all step IDs reachable from `stepId` via `next` edges (inclusive). */
export function getDescendants(graph: Record<string, Step>, stepId: string): string[] {
	const visited = new Set<string>();
	const queue = [stepId];
	while (queue.length > 0) {
		const current = queue.pop();
		if (!current) break;
		if (visited.has(current)) continue;
		visited.add(current);
		for (const next of graph[current]?.next ?? []) {
			queue.push(next);
		}
	}
	visited.delete(stepId);
	return [...visited];
}

/** Get all nodes connected to `stepId` — ancestors + self + descendants. */
export function getConnectedBranch(graph: Record<string, Step>, stepId: string): string[] {
	const ancestors = getAncestors(graph, stepId);
	const descendants = getDescendants(graph, stepId);
	return [...ancestors, stepId, ...descendants];
}

/** Get all step IDs belonging to a group (or ungrouped if group is undefined). */
export function getGroupStepIds(graph: Record<string, Step>, group: string | undefined): string[] {
	if (!group) return Object.keys(graph).filter((id) => !graph[id].group);
	return Object.keys(graph).filter((id) => graph[id].group === group);
}
