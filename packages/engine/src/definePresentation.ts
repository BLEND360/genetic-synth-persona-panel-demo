import { getRootId } from "./core/graphHelpers";
import type { StoreConfig } from "./core/storeTypes";

/**
 * Validates and freezes a presentation configuration.
 * Call this at module scope to catch configuration errors early.
 *
 * @throws if the graph has no root (a node with no predecessors)
 * @throws if any node in the graph has no matching position
 */
export function definePresentation(config: StoreConfig): Readonly<StoreConfig> {
	const { graph, positions } = config;

	// Validate: graph must have a root
	getRootId(graph);

	// Validate: every node must have a position
	for (const id of Object.keys(graph)) {
		if (!positions[id]) {
			throw new Error(`definePresentation: node "${id}" has no position entry`);
		}
	}

	// Validate: step.group must reference a key in config.groups
	const groupKeys = new Set(Object.keys(config.groups));
	for (const [id, step] of Object.entries(graph)) {
		if (step.group && groupKeys.size > 0 && !groupKeys.has(step.group)) {
			throw new Error(`definePresentation: step "${id}" references unknown group "${step.group}"`);
		}
	}

	// Validate: initialStepId must exist in graph if provided
	if (config.initialStepId && !graph[config.initialStepId]) {
		throw new Error(`definePresentation: initialStepId "${config.initialStepId}" not found in graph`);
	}

	// Validate: all steps in playbackSequence must exist in graph
	if (config.playbackSequence) {
		for (const entry of config.playbackSequence) {
			if (typeof entry === "string") {
				if (!graph[entry]) {
					throw new Error(`definePresentation: playbackSequence step "${entry}" not found in graph`);
				}
			} else {
				if (entry.select && !graph[entry.select]) {
					throw new Error(`definePresentation: playbackSequence select "${entry.select}" not found in graph`);
				}
				if (entry.reveal) {
					for (const revealId of entry.reveal) {
						if (!graph[revealId]) {
							throw new Error(`definePresentation: playbackSequence reveal "${revealId}" not found in graph`);
						}
					}
				}
				if (entry.camera && "fit" in entry.camera) {
					for (const fitId of entry.camera.fit) {
						if (!graph[fitId] && !positions[fitId]) {
							throw new Error(
								`definePresentation: playbackSequence camera.fit "${fitId}" not found in graph or positions`,
							);
						}
					}
				}
			}
		}
	}

	// Validate: every annotation must have a position and reference a valid step
	if (config.annotations) {
		for (const ann of config.annotations) {
			if (!positions[ann.id]) {
				throw new Error(`definePresentation: annotation "${ann.id}" has no position entry`);
			}
			if (!graph[ann.step]) {
				throw new Error(`definePresentation: annotation "${ann.id}" references unknown step "${ann.step}"`);
			}
		}
	}

	return Object.freeze(config);
}
