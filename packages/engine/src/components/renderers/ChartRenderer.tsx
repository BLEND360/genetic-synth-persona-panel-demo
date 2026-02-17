import {
	Area,
	AreaChart,
	Bar,
	BarChart,
	CartesianGrid,
	Cell,
	Label,
	Line,
	LineChart,
	ReferenceLine,
	ResponsiveContainer,
	Scatter,
	ScatterChart,
	Tooltip,
	XAxis,
	YAxis,
	ZAxis,
} from "recharts";

interface ChartRendererProps {
	chartType: "bar" | "line" | "area" | "scatter";
	data: unknown[];
}

const SERIES_COLORS = ["#053057", "#00EDED", "#0D9488", "#D97706"];

function getDataKeys(data: unknown[]): { nameKey: string; valueKeys: string[] } {
	if (data.length === 0) return { nameKey: "name", valueKeys: [] };

	const firstRow = data[0] as Record<string, unknown>;
	const allKeys = Object.keys(firstRow);

	let nameKey = "name";
	if (!allKeys.includes("name")) {
		const stringKey = allKeys.find((k) => typeof firstRow[k] === "string");
		nameKey = stringKey ?? allKeys[0];
	}

	const valueKeys = allKeys.filter((k) => k !== nameKey);
	return { nameKey, valueKeys };
}

const AXIS_STYLE = { fontSize: 10, fill: "#9CA3AF", fontFamily: "Inter, system-ui, sans-serif" };
const TOOLTIP_STYLE = {
	fontSize: 12,
	borderRadius: 8,
	border: "1px solid #E5E7EB",
	boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
};

/** Scatter data uses explicit x/y/z keys + a name for tooltip display */
function getScatterKeys(data: unknown[]): { xKey: string; yKey: string; zKey: string | null } {
	if (data.length === 0) return { xKey: "x", yKey: "y", zKey: null };

	const firstRow = data[0] as Record<string, unknown>;
	const allKeys = Object.keys(firstRow);
	const numericKeys = allKeys.filter((k) => typeof firstRow[k] === "number");

	return {
		xKey: numericKeys[0] ?? "x",
		yKey: numericKeys[1] ?? "y",
		zKey: numericKeys[2] ?? null,
	};
}

const QUADRANT_COLORS = ["#DC2626", "#D97706", "#0D9488", "#9CA3AF"];

export function ChartRenderer({ chartType, data }: ChartRendererProps) {
	if (chartType === "scatter") {
		const typedData = data as Record<string, unknown>[];
		const { xKey, yKey, zKey } = getScatterKeys(data);

		// Find midpoints for reference lines
		const xValues = typedData.map((d) => Number(d[xKey]));
		const yValues = typedData.map((d) => Number(d[yKey]));
		const xMid = (Math.min(...xValues) + Math.max(...xValues)) / 2;
		const yMid = (Math.min(...yValues) + Math.max(...yValues)) / 2;

		return (
			<ResponsiveContainer width="100%" height={220}>
				<ScatterChart margin={{ top: 12, right: 16, bottom: 8, left: 0 }}>
					<CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
					<XAxis
						type="number"
						dataKey={xKey}
						tick={AXIS_STYLE}
						stroke="#E5E7EB"
						tickLine={false}
						axisLine={false}
						name={xKey}
					>
						<Label
							value={xKey.replace(/_/g, " ")}
							position="bottom"
							style={{ ...AXIS_STYLE, fontSize: 9 }}
							offset={-2}
						/>
					</XAxis>
					<YAxis
						type="number"
						dataKey={yKey}
						tick={AXIS_STYLE}
						stroke="#E5E7EB"
						tickLine={false}
						axisLine={false}
						name={yKey}
					>
						<Label
							value={yKey.replace(/_/g, " ")}
							position="insideLeft"
							angle={-90}
							style={{ ...AXIS_STYLE, fontSize: 9 }}
							offset={10}
						/>
					</YAxis>
					{zKey && <ZAxis type="number" dataKey={zKey} range={[80, 400]} />}
					<ReferenceLine x={xMid} stroke="#E5E7EB" strokeDasharray="4 4" />
					<ReferenceLine y={yMid} stroke="#E5E7EB" strokeDasharray="4 4" />
					<Tooltip
						contentStyle={TOOLTIP_STYLE}
						formatter={(value: unknown, key: string | undefined) => [String(value), (key ?? "").replace(/_/g, " ")]}
						labelFormatter={(_, payload) => {
							const item = payload?.[0]?.payload as Record<string, unknown> | undefined;
							return item?.name ? String(item.name) : "";
						}}
					/>
					<Scatter data={typedData}>
						{typedData.map((entry, i) => {
							const x = Number(entry[xKey]);
							const y = Number(entry[yKey]);
							const color =
								x >= xMid && y >= yMid
									? QUADRANT_COLORS[0] // high x, high y
									: x < xMid && y >= yMid
										? QUADRANT_COLORS[1] // low x, high y
										: x >= xMid && y < yMid
											? QUADRANT_COLORS[2] // high x, low y
											: QUADRANT_COLORS[3]; // low x, low y
							return <Cell key={String(entry.name ?? i)} fill={color} fillOpacity={0.8} />;
						})}
					</Scatter>
				</ScatterChart>
			</ResponsiveContainer>
		);
	}

	const { nameKey, valueKeys } = getDataKeys(data);

	if (valueKeys.length === 0) {
		return <p className="text-sm text-gray-400">No data to display</p>;
	}

	const typedData = data as Record<string, unknown>[];

	const commonProps = {
		data: typedData,
		margin: { top: 8, right: 12, bottom: 4, left: -8 },
	};

	const gridProps = { strokeDasharray: "3 3", stroke: "#F3F4F6", vertical: false as const };

	const renderChart = () => {
		switch (chartType) {
			case "bar":
				return (
					<BarChart {...commonProps}>
						<CartesianGrid {...gridProps} />
						<XAxis dataKey={nameKey} tick={AXIS_STYLE} stroke="#E5E7EB" tickLine={false} axisLine={false} />
						<YAxis tick={AXIS_STYLE} stroke="#E5E7EB" tickLine={false} axisLine={false} />
						<Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: "rgba(5, 48, 87, 0.04)" }} />
						{valueKeys.map((key, i) => (
							<Bar key={key} dataKey={key} fill={SERIES_COLORS[i % SERIES_COLORS.length]} radius={[3, 3, 0, 0]} />
						))}
					</BarChart>
				);
			case "line":
				return (
					<LineChart {...commonProps}>
						<CartesianGrid {...gridProps} />
						<XAxis dataKey={nameKey} tick={AXIS_STYLE} stroke="#E5E7EB" tickLine={false} axisLine={false} />
						<YAxis tick={AXIS_STYLE} stroke="#E5E7EB" tickLine={false} axisLine={false} />
						<Tooltip contentStyle={TOOLTIP_STYLE} />
						{valueKeys.map((key, i) => (
							<Line
								key={key}
								type="monotone"
								dataKey={key}
								stroke={SERIES_COLORS[i % SERIES_COLORS.length]}
								strokeWidth={2}
								dot={{ r: 3, fill: SERIES_COLORS[i % SERIES_COLORS.length], strokeWidth: 0 }}
								activeDot={{ r: 4, strokeWidth: 2, stroke: "#fff" }}
							/>
						))}
					</LineChart>
				);
			case "area":
				return (
					<AreaChart {...commonProps}>
						<CartesianGrid {...gridProps} />
						<XAxis dataKey={nameKey} tick={AXIS_STYLE} stroke="#E5E7EB" tickLine={false} axisLine={false} />
						<YAxis tick={AXIS_STYLE} stroke="#E5E7EB" tickLine={false} axisLine={false} />
						<Tooltip contentStyle={TOOLTIP_STYLE} />
						{valueKeys.map((key, i) => (
							<Area
								key={key}
								type="monotone"
								dataKey={key}
								stroke={SERIES_COLORS[i % SERIES_COLORS.length]}
								fill={SERIES_COLORS[i % SERIES_COLORS.length]}
								fillOpacity={0.1}
								strokeWidth={2}
							/>
						))}
					</AreaChart>
				);
		}
	};

	return (
		<ResponsiveContainer width="100%" height={200}>
			{renderChart()}
		</ResponsiveContainer>
	);
}
