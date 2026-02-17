import { AnnotationNode, BaseNode, GroupNode, IntegrationNode, NotificationNode } from "@blend/cinematic-engine";
import type { NodeTypes } from "@xyflow/react";
import { CustomNode } from "./CustomNode";

/**
 * Node type registry — maps step `type` strings to React components.
 *
 * BaseNode handles all standard types via theme lookup (colors, icons, labels).
 * Add specialized node components here only when you need custom rendering.
 *
 * Example — adding a custom "database" node type:
 *   import { DatabaseNode } from "./DatabaseNode";
 *   export const nodeTypes: NodeTypes = { ...nodeTypes, database: DatabaseNode };
 */
export const nodeTypes: NodeTypes = {
	// Standard step types — all use BaseNode directly
	setup: BaseNode,
	briefing: BaseNode,
	steering: BaseNode,
	focus: BaseNode,
	intelligence: BaseNode,
	reasoning: BaseNode,
	action: BaseNode,
	options: BaseNode,
	decision: BaseNode,

	// Custom node (example — demonstrates building your own node component)
	custom: CustomNode,

	// Engine-provided specialized nodes
	notification: NotificationNode,
	integration: IntegrationNode,

	// Engine-provided layout nodes
	annotation: AnnotationNode,
	group: GroupNode,
};
