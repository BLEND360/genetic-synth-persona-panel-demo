import { cn } from "../../lib/cn";

interface TableRendererProps {
	columns: string[];
	rows: Record<string, unknown>[];
}

function rowKey(row: Record<string, unknown>, columns: string[], index: number): string {
	const parts = columns.slice(0, 2).map((col) => String(row[col] ?? ""));
	const key = parts.join("-");
	return key || `row-${index}`;
}

/** Status-aware color coding for known status-like values */
function cellColor(value: string): string | undefined {
	const lower = value.toLowerCase();
	if (lower.includes("stockout") || lower.includes("anomaly") || lower.includes("high risk")) {
		return "text-red-600 font-medium";
	}
	if (lower.includes("overstock") || lower.includes("medium") || lower.includes("warning")) {
		return "text-amber-600 font-medium";
	}
	if (lower === "ok" || lower.includes("healthy") || lower.includes("low risk") || lower.includes("normal")) {
		return "text-teal-600 font-medium";
	}
	return undefined;
}

export function TableRenderer({ columns, rows }: TableRendererProps) {
	return (
		<div className="max-h-64 overflow-auto rounded-lg border border-[var(--color-border)]">
			<table className="w-full text-left text-xs">
				<thead className="sticky top-0 bg-gray-100/95 backdrop-blur-sm">
					<tr>
						{columns.map((col) => (
							<th
								key={col}
								className="whitespace-nowrap border-b border-[var(--color-border)] px-3 py-2 text-[11px] font-semibold uppercase tracking-wide text-gray-500"
							>
								{col}
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{rows.map((row, i) => (
						<tr
							key={rowKey(row, columns, i)}
							className={cn(
								"border-b border-gray-100 last:border-b-0 transition-colors",
								i % 2 === 0 ? "bg-white" : "bg-gray-50/50",
								"hover:bg-sky-50/30",
							)}
						>
							{columns.map((col) => {
								const val = String(row[col] ?? "");
								const colorClass = cellColor(val);
								return (
									<td key={col} className={cn("whitespace-nowrap px-3 py-1.5 text-gray-700", colorClass)}>
										{val}
									</td>
								);
							})}
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
}
