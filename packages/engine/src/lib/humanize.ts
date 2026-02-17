/** Convert snake_case tool name to title case: query_inventory_alerts -> Query Inventory Alerts */
export function humanizeName(name: string): string {
	return name
		.split("_")
		.map((w) => w.charAt(0).toUpperCase() + w.slice(1))
		.join(" ");
}
