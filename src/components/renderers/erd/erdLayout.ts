import type { ErdNodeData } from "@blend/cinematic-engine";
import type { Node } from "@xyflow/react";
import { databaseSchema, foreignKeys } from "@/data/schema";

/**
 * ERD table positions + viewport — exported via P key in dev mode.
 *
 * Workflow: drag tables in the ERD panel, press P to export, paste here.
 * HMR picks up changes instantly.
 */
const TABLE_POSITIONS: Record<string, { x: number; y: number }> = {
	orders: { x: 14, y: 93 },
	products: { x: 312, y: 279 },
	users: { x: 372, y: -8 },
};

export const DEFAULT_VIEWPORT = { x: 27, y: 35, zoom: 0.96 };

export const erdNodes: Node<ErdNodeData>[] = databaseSchema.map((table) => ({
	id: `erd-${table.name}`,
	type: "erdTable",
	position: TABLE_POSITIONS[table.name] ?? { x: 0, y: 0 },
	data: {
		tableName: table.name,
		rowCount: table.rowCount,
		columns: table.columns,
	},
	connectable: false,
}));

// FK source handles on the RIGHT, PK target handles on the LEFT (matching ErdTableNode).
export const erdEdgeDefs = foreignKeys.map((fk) => ({
	edgeId: `erd-fk-${fk.from.table}.${fk.from.column}->${fk.to.table}.${fk.to.column}`,
	sourceNodeId: `erd-${fk.from.table}`,
	targetNodeId: `erd-${fk.to.table}`,
	sourceHandle: `${fk.from.column}-right`,
	targetHandle: `${fk.to.column}-left`,
}));
