import type { ErdColumn } from "@blend/cinematic-engine";

export interface ForeignKey {
	from: { table: string; column: string };
	to: { table: string; column: string };
}

export interface SchemaTable {
	name: string;
	rowCount: string;
	columns: ErdColumn[];
}

export const databaseSchema: SchemaTable[] = [
	{
		name: "users",
		rowCount: "3.2K",
		columns: [
			{ name: "user_id", type: "VARCHAR", isPrimaryKey: true },
			{ name: "email", type: "VARCHAR" },
			{ name: "signup_date", type: "DATE", isTimeColumn: true },
			{ name: "plan", type: "VARCHAR" },
		],
	},
	{
		name: "products",
		rowCount: "850",
		columns: [
			{ name: "product_id", type: "VARCHAR", isPrimaryKey: true },
			{ name: "name", type: "VARCHAR" },
			{ name: "category", type: "VARCHAR" },
			{ name: "price", type: "DECIMAL" },
		],
	},
	{
		name: "orders",
		rowCount: "12.4K",
		columns: [
			{ name: "order_id", type: "VARCHAR", isPrimaryKey: true },
			{ name: "user_id", type: "VARCHAR", isForeignKey: true },
			{ name: "product_id", type: "VARCHAR", isForeignKey: true },
			{ name: "order_date", type: "DATE", isTimeColumn: true },
			{ name: "amount", type: "DECIMAL" },
		],
	},
];

export const foreignKeys: ForeignKey[] = [
	{ from: { table: "orders", column: "user_id" }, to: { table: "users", column: "user_id" } },
	{ from: { table: "orders", column: "product_id" }, to: { table: "products", column: "product_id" } },
];
