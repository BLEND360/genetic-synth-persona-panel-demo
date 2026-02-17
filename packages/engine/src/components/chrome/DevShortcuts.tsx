import { cn } from "../../lib/cn";
import { useIsErdPanelOpen } from "../../playback/useIsErdPanelOpen";

const isMac = typeof navigator !== "undefined" && /Mac|iPod|iPhone|iPad/.test(navigator.userAgent);
const mod = isMac ? "\u2318" : "Ctrl";

interface DevShortcutsProps {
	isLayoutMode: boolean;
}

/**
 * Unified shortcuts reference panel — always visible in dev mode.
 * Content adapts to the current mode (preview vs layout).
 */
export function DevShortcuts({ isLayoutMode }: DevShortcutsProps) {
	return (
		<div className="fixed bottom-4 left-4 z-40 flex flex-col gap-3 rounded-lg border border-gray-200 bg-white/90 px-4 py-3 text-xs text-gray-500 shadow-sm backdrop-blur-sm">
			{/* Mode indicator */}
			<div className="flex items-center gap-2">
				<span className={cn("h-2 w-2 rounded-full", isLayoutMode ? "bg-amber-400" : "bg-emerald-400")} />
				<span
					className={cn(
						"text-[10px] font-semibold uppercase tracking-widest",
						isLayoutMode ? "text-amber-600" : "text-gray-400",
					)}
				>
					{isLayoutMode ? "Layout Mode" : "Preview Mode"}
				</span>
			</div>

			{/* Mode toggle — always shown */}
			<ul className="space-y-1.5">
				<Shortcut keys={["L"]} label={isLayoutMode ? "Switch to preview" : "Switch to layout"} />
			</ul>

			<div className="border-t border-gray-100" />

			{/* Mode-specific shortcuts */}
			{isLayoutMode ? <LayoutShortcuts /> : <PreviewShortcuts />}

			{/* Footnote */}
			<p className="border-t border-gray-100 pt-2 text-[10px] leading-snug text-gray-400">
				Dev only — hidden in production.
			</p>
		</div>
	);
}

function PreviewShortcuts() {
	const isErdOpen = useIsErdPanelOpen();

	return (
		<>
			{isErdOpen && (
				<>
					<Section title="ERD Panel">
						<Shortcut keys={["P"]} label="Export table positions" />
					</Section>
					<div className="border-t border-gray-100" />
				</>
			)}
			<Section title="Playback">
				<Shortcut keys={["Space"]} label="Play / pause" />
				<Shortcut keys={["\u2192"]} label="Next step" />
				<Shortcut keys={["\u2190"]} label="Go back" />
				<Shortcut keys={["Home"]} label="Go to start" />
				<Shortcut keys={["End"]} label="Jump to end" />
				<Shortcut keys={["Esc"]} label="Close overlay" />
			</Section>
		</>
	);
}

function LayoutShortcuts() {
	return (
		<>
			<Section title="Edit">
				<Shortcut keys={[mod, "Z"]} label="Undo" />
				<Shortcut keys={["E"]} label="Export positions" />
			</Section>
			<div className="border-t border-gray-100" />
			<Section title="Canvas">
				<Shortcut keys={["Drag"]} label="Move node / group" />
				<Shortcut keys={["Drag handles"]} label="Resize group" />
				<Shortcut keys={["Middle / Right"]} label="Pan canvas" />
			</Section>
		</>
	);
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
	return (
		<div>
			<div className="mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-gray-300">{title}</div>
			<ul className="space-y-1.5">{children}</ul>
		</div>
	);
}

function Shortcut({ keys, label }: { keys: string[]; label: string }) {
	return (
		<li className="flex items-center gap-2">
			<span className="flex gap-0.5">
				{keys.map((k) => (
					<kbd
						key={k}
						className="inline-flex min-w-[20px] items-center justify-center rounded border border-gray-300 bg-gray-50 px-1.5 py-0.5 font-mono text-[10px] leading-none text-gray-600"
					>
						{k}
					</kbd>
				))}
			</span>
			<span className="text-gray-500">{label}</span>
		</li>
	);
}
