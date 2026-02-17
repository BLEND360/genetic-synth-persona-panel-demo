import { AnimatePresence, motion } from "framer-motion";

interface TeamsMessageProps {
	channel: string;
	sender: string;
	title: string;
	body: string;
	footer?: string;
}

export type ApprovalPhase = "pending" | "approving" | "approved";

function TeamsLogo() {
	return (
		<svg width="16" height="16" viewBox="0 0 28 28" fill="none">
			<title>Microsoft Teams</title>
			<rect width="28" height="28" rx="4" fill="#6264A7" />
			<circle cx="16" cy="10.5" r="2.5" fill="white" fillOpacity="0.8" />
			<path d="M11 13h10a1 1 0 011 1v4a3 3 0 01-3 3h-6a3 3 0 01-3-3v-4a1 1 0 011-1z" fill="white" fillOpacity="0.8" />
			<circle cx="10.5" cy="11" r="2" fill="white" />
			<path d="M7 13.5h7a1 1 0 011 1v3.5a2.5 2.5 0 01-2.5 2.5h-4A2.5 2.5 0 016 18v-3.5a1 1 0 011-1z" fill="white" />
		</svg>
	);
}

function AgentAvatar() {
	return (
		<div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#6264A7] to-[#4B4DA0]">
			<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
				<title>Agent</title>
				<path
					strokeLinecap="round"
					strokeLinejoin="round"
					d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714a2.25 2.25 0 00.659 1.591L19 14.5m-4.75-11.396c.25.023.5.05.75.082M5 14.5l-1.456 1.456a1.5 1.5 0 001.06 2.544h14.792a1.5 1.5 0 001.06-2.544L19 14.5"
				/>
			</svg>
		</div>
	);
}

function renderBody(text: string) {
	const paragraphs = text.split("\n\n");
	return paragraphs.map((para) => {
		const paraKey = `p-${para.slice(0, 32)}`;
		const lines = para.split("\n");
		return (
			<div key={paraKey} className="mt-1.5 first:mt-0">
				{lines.map((line, j) => {
					const lineKey = `l-${line.slice(0, 32)}-${j}`;
					const isBullet = line.trimStart().startsWith("-") || line.trimStart().startsWith("*");
					if (isBullet) {
						const content = line.trimStart().replace(/^[-*]\s*/, "");
						return (
							<div key={lineKey} className="flex gap-1.5 pl-0.5 text-[12px] leading-relaxed text-gray-600">
								<span className="shrink-0 text-gray-400">•</span>
								<span>{content}</span>
							</div>
						);
					}
					return (
						<div key={lineKey} className="text-[12px] leading-relaxed text-gray-700">
							{line}
						</div>
					);
				})}
			</div>
		);
	});
}

function ApprovalButtons({ phase }: { phase: ApprovalPhase }) {
	return (
		<div className="mt-3 flex gap-1.5">
			<AnimatePresence mode="wait">
				{phase === "pending" && (
					<motion.div
						key="pending"
						className="flex gap-1.5"
						exit={{ opacity: 0, y: -4 }}
						transition={{ duration: 0.2 }}
					>
						<span className="rounded bg-[#6264A7] px-3 py-1 text-[11px] font-medium text-white">Approve</span>
						<span className="rounded border border-gray-300 bg-white px-3 py-1 text-[11px] font-medium text-gray-600">
							Reject
						</span>
						<span className="rounded border border-gray-300 bg-white px-3 py-1 text-[11px] font-medium text-gray-600">
							Request Changes
						</span>
					</motion.div>
				)}
				{phase === "approving" && (
					<motion.div
						key="approving"
						className="flex items-center gap-2"
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						transition={{ duration: 0.2 }}
					>
						<span className="flex items-center gap-1.5 rounded bg-[#6264A7]/80 px-3 py-1 text-[11px] font-medium text-white">
							<svg width="10" height="10" viewBox="0 0 14 14" className="animate-spin">
								<title>Processing</title>
								<circle
									cx="7"
									cy="7"
									r="5.5"
									stroke="currentColor"
									strokeWidth="1.5"
									fill="none"
									strokeDasharray="20 14"
									strokeLinecap="round"
								/>
							</svg>
							Approving...
						</span>
					</motion.div>
				)}
				{phase === "approved" && (
					<motion.div
						key="approved"
						initial={{ opacity: 0, scale: 0.95 }}
						animate={{ opacity: 1, scale: 1 }}
						transition={{ type: "spring", stiffness: 400, damping: 25 }}
					>
						<span className="flex items-center gap-1 rounded bg-emerald-600 px-3 py-1 text-[11px] font-medium text-white">
							<svg width="10" height="10" viewBox="0 0 14 14" fill="none">
								<title>Approved</title>
								<path
									d="M3 7.5L6 10.5L11 4"
									stroke="currentColor"
									strokeWidth="1.5"
									strokeLinecap="round"
									strokeLinejoin="round"
								/>
							</svg>
							Approved
						</span>
					</motion.div>
				)}
			</AnimatePresence>
		</div>
	);
}

function SelectionTile({
	label,
	metrics,
	isSelected,
	isDimmed,
}: {
	label: string;
	metrics: { name: string; value: string }[];
	isSelected: boolean;
	isDimmed: boolean;
}) {
	return (
		<div
			className={`rounded-lg border px-3 py-2 transition-opacity ${
				isDimmed
					? "border-gray-100 bg-gray-50/50 opacity-50"
					: isSelected
						? "border-[#6264A7] bg-[#6264A7]/5"
						: "border-gray-200 bg-white"
			}`}
		>
			<div className="flex items-center gap-2">
				<div
					className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border-2 ${
						isSelected ? "border-[#6264A7] bg-[#6264A7]" : "border-gray-300"
					}`}
				>
					{isSelected && <div className="h-1.5 w-1.5 rounded-full bg-white" />}
				</div>
				<span className={`text-[11px] font-semibold ${isSelected ? "text-[#6264A7]" : "text-gray-700"}`}>{label}</span>
			</div>
			<div className="mt-1 ml-5.5 flex flex-wrap gap-x-3 gap-y-0.5">
				{metrics.map((m) => (
					<span key={m.name} className="text-[10px] text-gray-500">
						<span className="text-gray-400">{m.name}</span>{" "}
						<span className={isSelected && !isDimmed ? "font-medium text-gray-800" : "font-medium text-gray-600"}>
							{m.value}
						</span>
					</span>
				))}
			</div>
		</div>
	);
}

function SelectionTiles({
	options,
	phase,
	selectedIndex = 0,
}: {
	options: ComparisonOptions;
	phase: ApprovalPhase;
	selectedIndex?: number;
}) {
	const { columns, rows } = options;
	const labelCol = columns[0];
	const metricCols = columns.slice(1);
	const submitted = phase === "approving" || phase === "approved";

	const tiles = rows.map((row, i) => ({
		label: String(row[labelCol] ?? ""),
		metrics: metricCols.map((col) => ({ name: humanizeColumn(col), value: String(row[col] ?? "") })),
		isSelected: i === selectedIndex,
		isDimmed: submitted && i !== selectedIndex,
	}));

	return (
		<div className="mt-3 flex flex-col gap-1.5">
			{tiles.map((t) => (
				<SelectionTile key={t.label} {...t} />
			))}

			{/* Submit button */}
			<div className="mt-1">
				<AnimatePresence mode="wait">
					{phase === "pending" && (
						<motion.div key="submit" exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
							<span className="inline-block rounded bg-[#6264A7] px-4 py-1 text-[11px] font-medium text-white">
								Submit
							</span>
						</motion.div>
					)}
					{phase === "approving" && (
						<motion.div key="submitting" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
							<span className="inline-flex items-center gap-1.5 rounded bg-[#6264A7]/80 px-4 py-1 text-[11px] font-medium text-white">
								<svg width="10" height="10" viewBox="0 0 14 14" className="animate-spin">
									<title>Processing</title>
									<circle
										cx="7"
										cy="7"
										r="5.5"
										stroke="currentColor"
										strokeWidth="1.5"
										fill="none"
										strokeDasharray="20 14"
										strokeLinecap="round"
									/>
								</svg>
								Submitting...
							</span>
						</motion.div>
					)}
					{phase === "approved" && (
						<motion.div
							key="submitted"
							initial={{ opacity: 0, scale: 0.95 }}
							animate={{ opacity: 1, scale: 1 }}
							transition={{ type: "spring", stiffness: 400, damping: 25 }}
						>
							<span className="inline-flex items-center gap-1 rounded bg-emerald-600 px-4 py-1 text-[11px] font-medium text-white">
								<svg width="10" height="10" viewBox="0 0 14 14" fill="none">
									<title>Submitted</title>
									<path
										d="M3 7.5L6 10.5L11 4"
										stroke="currentColor"
										strokeWidth="1.5"
										strokeLinecap="round"
										strokeLinejoin="round"
									/>
								</svg>
								Submitted
							</span>
						</motion.div>
					)}
				</AnimatePresence>
			</div>
		</div>
	);
}

export interface ComparisonOptions {
	columns: string[];
	rows: Record<string, unknown>[];
	/** Index of the selected/recommended row (0-based). Gets green highlight. */
	selectedIndex?: number;
}

export interface TeamsMessageRendererProps {
	channel: string;
	sender: string;
	title: string;
	body: string;
	footer?: string;
	options?: ComparisonOptions;
	phase: ApprovalPhase;
	/** When provided, renders selection buttons instead of Approve/Reject/Request Changes. */
	selectionLabels?: string[];
	/** Index of the auto-selected option (0-based). Defaults to 0. */
	selectionIndex?: number;
}

const ALL_CAPS = new Set(["roi", "id", "sku", "pql", "rfm"]);

function humanizeColumn(col: string): string {
	return col
		.replace(/_/g, " ")
		.split(" ")
		.map((w) => (ALL_CAPS.has(w.toLowerCase()) ? w.toUpperCase() : w.replace(/^\w/, (c) => c.toUpperCase())))
		.join(" ");
}

function ComparisonTable({ options }: { options: ComparisonOptions }) {
	const { columns, rows, selectedIndex } = options;
	return (
		<div className="mt-2 overflow-hidden rounded border border-gray-200">
			<table className="w-full text-left text-[11px]">
				<thead>
					<tr className="border-b border-gray-200 bg-gray-50">
						{columns.map((col) => (
							<th key={col} className="px-2 py-1.5 font-semibold text-gray-600">
								{humanizeColumn(col)}
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{rows.map((row, i) => {
						const isSelected = selectedIndex === i;
						const rowKey = `row-${columns.map((c) => String(row[c] ?? "")).join("-")}`;
						return (
							<tr
								key={rowKey}
								className={
									isSelected
										? "border-b border-emerald-200 bg-emerald-50 last:border-b-0"
										: "border-b border-gray-100 last:border-b-0"
								}
							>
								{columns.map((col) => (
									<td
										key={`${rowKey}-${col}`}
										className={`px-2 py-1.5 ${isSelected ? "font-medium text-emerald-800" : "text-gray-700"}`}
									>
										{String(row[col] ?? "")}
									</td>
								))}
							</tr>
						);
					})}
				</tbody>
			</table>
		</div>
	);
}

export function TeamsMessageRenderer({
	channel,
	sender,
	title,
	body,
	footer,
	options,
	phase,
	selectionLabels,
	selectionIndex,
}: TeamsMessageRendererProps) {
	return (
		<div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
			{/* Purple accent bar */}
			<div className="h-1 bg-[#6264A7]" />

			{/* Channel header */}
			<div className="flex items-center gap-1.5 border-b border-gray-100 px-3 py-1.5">
				<TeamsLogo />
				<span className="text-[10px] font-medium text-gray-500">Microsoft Teams</span>
				<span className="text-[10px] text-gray-300">·</span>
				<span className="text-[10px] font-medium text-[#6264A7]">{channel}</span>
			</div>

			{/* Message body */}
			<div className="px-3 py-2.5">
				{/* Sender row */}
				<div className="flex items-center gap-2">
					<AgentAvatar />
					<div className="flex flex-col">
						<span className="text-[11px] font-semibold text-gray-800">{sender}</span>
						<span className="text-[9px] text-gray-400">Just now</span>
					</div>
				</div>

				{/* Title */}
				<div className="mt-2 text-[13px] font-semibold leading-snug text-gray-900">{title}</div>

				{/* Content */}
				<div className="mt-1.5">{renderBody(body)}</div>

				{/* Selection tiles OR comparison table + approval buttons */}
				{selectionLabels && options ? (
					<SelectionTiles options={options} phase={phase} selectedIndex={selectionIndex} />
				) : (
					<>
						{options && <ComparisonTable options={options} />}
						{footer && (
							<div className="mt-2 rounded bg-amber-50 px-2 py-1 text-[11px] font-medium text-amber-700">{footer}</div>
						)}
						<ApprovalButtons phase={phase} />
					</>
				)}
			</div>

			{/* Posted by footer */}
			<div className="border-t border-gray-100 px-3 py-1.5">
				<span className="text-[9px] text-gray-400">Posted by {sender}</span>
			</div>
		</div>
	);
}

/** Standalone renderer for use in RendererRegistry (auto-animates on its own timer) */
export function TeamsMessageAutoRenderer({ content }: { content: Record<string, unknown> }) {
	const props = content as unknown as TeamsMessageProps;
	return <TeamsMessageRenderer {...props} phase="approved" />;
}
