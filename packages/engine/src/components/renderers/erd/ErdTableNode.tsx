import type { NodeProps } from "@xyflow/react";
import { Handle, Position } from "@xyflow/react";
import { cn } from "../../../lib/cn";
import { useErdHighlightedHandles } from "./ErdHoverContext";

export interface ErdColumn {
	name: string;
	type: string;
	isPrimaryKey?: boolean;
	isForeignKey?: boolean;
	isTimeColumn?: boolean;
}

export interface ErdNodeData {
	tableName: string;
	rowCount: string;
	columns: ErdColumn[];
	[key: string]: unknown;
}

// --- Inline SVG icons (Key, Link, Clock) ---

function KeyIcon() {
	return (
		<svg width="12" height="12" viewBox="0 0 24 24" fill="none" className="text-amber-500" aria-hidden="true">
			<path
				d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"
				stroke="currentColor"
				strokeWidth="2"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	);
}

function LinkIcon() {
	return (
		<svg
			width="12"
			height="12"
			viewBox="0 0 24 24"
			fill="none"
			className="text-[var(--color-engine-primary)]"
			aria-hidden="true"
		>
			<path
				d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"
				stroke="currentColor"
				strokeWidth="2"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			<path
				d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"
				stroke="currentColor"
				strokeWidth="2"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	);
}

function ClockIcon() {
	return (
		<svg width="12" height="12" viewBox="0 0 24 24" fill="none" className="text-gray-400" aria-hidden="true">
			<circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
			<polyline
				points="12 6 12 12 16 14"
				stroke="currentColor"
				strokeWidth="2"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	);
}

function ColumnIcon({ col, isForeignKey }: { col: ErdColumn; isForeignKey: boolean }) {
	if (col.isPrimaryKey) return <KeyIcon />;
	if (isForeignKey) return <LinkIcon />;
	if (col.isTimeColumn) return <ClockIcon />;
	return null;
}

// --- Handle styling ---

function handleClasses(highlighted: boolean): string {
	return cn(
		"!size-2.5 !rounded-full !border !border-gray-300 !bg-gray-100",
		"hover:!border-[var(--color-engine-primary)] hover:!bg-sky-100",
		"!transition-colors",
		highlighted && "!border-[var(--color-engine-primary)] !bg-sky-100",
	);
}

export function ErdTableNode({ id, data }: NodeProps) {
	const { tableName, rowCount, columns } = data as ErdNodeData;
	const highlightedHandles = useErdHighlightedHandles(id);

	return (
		<div className="min-w-[180px] overflow-hidden rounded-md border border-gray-200 bg-white shadow-sm transition-shadow hover:shadow-md hover:ring-1 hover:ring-[var(--color-engine-primary)]/20">
			{/* Header */}
			<div className="border-b border-gray-200 bg-gray-50 px-3 py-2 text-center">
				<span className="text-sm font-semibold text-gray-800">{tableName}</span>{" "}
				<span className="text-xs font-normal text-gray-400">({rowCount})</span>
			</div>

			{/* Body */}
			<table className="w-full border-spacing-0">
				<tbody>
					{columns.map((col) => {
						const isForeignKey = !!col.isForeignKey;
						const isTargetHighlighted = highlightedHandles.includes(`${col.name}:target`);
						const isSourceHighlighted = highlightedHandles.includes(`${col.name}:source`);
						const isHighlighted = isTargetHighlighted || isSourceHighlighted;

						return (
							<tr key={col.name} className="text-xs hover:bg-gray-50/80">
								{/* Left cell: target handle + column name + icon */}
								<td className="py-1.5 pl-0 pr-6">
									<div className="relative flex items-center">
										{col.isPrimaryKey && (
											<Handle
												type="target"
												position={Position.Left}
												id={`${col.name}-left`}
												className={handleClasses(isTargetHighlighted)}
											/>
										)}
										<span
											className={cn(
												"px-2.5 text-gray-700",
												col.isPrimaryKey && "font-semibold",
												isHighlighted && "text-[var(--color-engine-primary)]",
											)}
										>
											{col.name}
										</span>
										<ColumnIcon col={col} isForeignKey={isForeignKey} />
									</div>
								</td>

								{/* Right cell: type + source handle */}
								<td className="py-1.5 pr-0 text-right font-light text-gray-400">
									<div className="relative flex items-center justify-end">
										<span className="pr-2.5">{col.type}</span>
										{isForeignKey && (
											<Handle
												type="source"
												position={Position.Right}
												id={`${col.name}-right`}
												className={handleClasses(isSourceHighlighted)}
											/>
										)}
									</div>
								</td>
							</tr>
						);
					})}
				</tbody>
			</table>
		</div>
	);
}
