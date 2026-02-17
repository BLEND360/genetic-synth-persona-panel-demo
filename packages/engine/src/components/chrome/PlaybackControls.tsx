import { Pause, Play, RotateCcw, SkipForward, StepForward } from "lucide-react";
import type { ReactNode } from "react";
import { useCallback } from "react";
import { usePlaybackControls } from "../../playback/selectors";

const btn =
	"relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-[var(--color-accent)] hover:text-white";

const alignClasses = {
	center: "left-1/2 -translate-x-1/2",
	right: "right-0",
} as const;

const arrowClasses = {
	center: "left-1/2 -translate-x-1/2",
	right: "right-2.5",
} as const;

function Tooltip({
	label,
	shortcut,
	children,
	align = "center",
}: {
	label: string;
	shortcut: string;
	children: ReactNode;
	align?: "center" | "right";
}) {
	return (
		<div className="group relative">
			{children}
			<div
				className={`pointer-events-none absolute top-full z-50 mt-2.5 rounded-md border border-gray-200 bg-white px-2.5 py-2 text-xs whitespace-nowrap text-gray-700 opacity-0 shadow-md transition-opacity group-hover:opacity-100 ${alignClasses[align]}`}
			>
				<div
					className={`absolute -top-[5px] h-2 w-2 rotate-45 border-t border-l border-gray-200 bg-white ${arrowClasses[align]}`}
				/>
				{label}
				<kbd className="ml-1.5 rounded border border-gray-200 bg-gray-100 px-1.5 py-0.5 font-mono text-[10px] text-gray-500">
					{shortcut}
				</kbd>
			</div>
		</div>
	);
}

export function PlaybackControls() {
	const { play, pause, advanceToNext, goToStart, goToEnd, playbackMode } = usePlaybackControls();

	const isPlaying = playbackMode === "playing";

	// Manual step: pause autoplay first, then advance one step
	const handleNext = useCallback(() => {
		if (isPlaying) pause();
		advanceToNext();
	}, [isPlaying, pause, advanceToNext]);

	return (
		<div className="flex items-center gap-1">
			<Tooltip label="Reset" shortcut="Home">
				<button type="button" onClick={goToStart} className={btn} aria-label="Reset">
					<RotateCcw size={15} />
				</button>
			</Tooltip>

			<Tooltip label={isPlaying ? "Pause" : "Play"} shortcut="Space">
				<button
					type="button"
					onClick={isPlaying ? pause : play}
					className={btn}
					aria-label={isPlaying ? "Pause" : "Play"}
				>
					{isPlaying ? <Pause size={15} /> : <Play size={15} />}
				</button>
			</Tooltip>

			<Tooltip label="Next step" shortcut="→">
				<button type="button" onClick={handleNext} className={btn} aria-label="Next step">
					<StepForward size={15} />
				</button>
			</Tooltip>

			<Tooltip label="Jump to end" shortcut="End" align="right">
				<button type="button" onClick={goToEnd} className={btn} aria-label="Jump to end">
					<SkipForward size={15} />
				</button>
			</Tooltip>
		</div>
	);
}
