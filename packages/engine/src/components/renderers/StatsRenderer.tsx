import type { StatsEntry } from "../../types";

interface StatsRendererProps {
	entries: StatsEntry[];
}

const trendColor: Record<string, string> = {
	up: "text-emerald-600",
	down: "text-red-500",
	flat: "text-gray-400",
};

const trendArrow: Record<string, string> = {
	up: "↑",
	down: "↓",
	flat: "→",
};

export function StatsRenderer({ entries }: StatsRendererProps) {
	return (
		<div className="grid grid-cols-2 gap-3">
			{entries.map((entry, i) => (
				<div
					key={`${entry.label}-${i}`}
					className="rounded-lg border border-[var(--color-border)] bg-white px-3.5 py-3 shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
				>
					<p className="text-[11px] font-medium uppercase tracking-wide text-gray-400">{entry.label}</p>
					<div className="mt-1.5 flex items-baseline gap-2">
						<p className="text-xl font-bold tracking-tight text-gray-900">{entry.value}</p>
						{entry.trend && entry.trendValue && (
							<span className={`text-xs font-semibold ${trendColor[entry.trend] ?? "text-gray-400"}`}>
								{trendArrow[entry.trend]} {entry.trendValue}
							</span>
						)}
					</div>
					{entry.subtitle && <p className="mt-0.5 text-[10px] text-gray-400">{entry.subtitle}</p>}
				</div>
			))}
		</div>
	);
}
