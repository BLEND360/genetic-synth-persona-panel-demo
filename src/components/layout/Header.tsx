import { LAYOUT_MODE, PlaybackControls } from "@blend/cinematic-engine";

export function Header() {
	return (
		<header className="flex h-12 shrink-0 items-center justify-between border-b border-[var(--color-border)] bg-white px-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
			<div className="flex items-center gap-3">
				<img src={`${import.meta.env.BASE_URL}blend-logo.svg`} alt="Blend" className="h-5 shrink-0" />
				<span className="text-sm text-gray-300">|</span>
				<span className="text-sm font-medium text-gray-500">
					{LAYOUT_MODE ? "Layout Editor" : "Focal Point Example Demo"}
				</span>
			</div>

			{!LAYOUT_MODE && <PlaybackControls />}
		</header>
	);
}
