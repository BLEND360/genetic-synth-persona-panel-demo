import type { CustomCardProps } from "@blend/cinematic-engine";
import { ContentCard } from "@blend/cinematic-engine";

interface HighlightCardData {
	type: "highlight";
	title?: string;
	message?: string;
	color?: string;
}

/**
 * Example custom card — demonstrates the `CustomCardProps` pattern.
 *
 * Custom cards receive `{ card, onComplete }`:
 * - `card` is a loose `{ type: string; [key: string]: unknown }` — access
 *   your fields directly (e.g., `card.title`, `card.message`).
 * - `onComplete()` MUST be called to advance to the next card. Without it
 *   the card stack stalls. Use `ContentCard`'s `onMount` prop for fire-and-forget.
 *
 * Register this card in `App.tsx` via the `cards` prop on `CinematicCanvas`.
 */
export function HighlightCard({ card, onComplete }: CustomCardProps) {
	const { title = "Highlight", message = "", color = "purple" } = card as HighlightCardData;

	const colorMap: Record<string, { bg: string; border: string; text: string; accent: string }> = {
		purple: { bg: "bg-purple-50", border: "border-purple-200", text: "text-purple-800", accent: "bg-purple-500" },
		blue: { bg: "bg-blue-50", border: "border-blue-200", text: "text-blue-800", accent: "bg-blue-500" },
		green: { bg: "bg-green-50", border: "border-green-200", text: "text-green-800", accent: "bg-green-500" },
		amber: { bg: "bg-amber-50", border: "border-amber-200", text: "text-amber-800", accent: "bg-amber-500" },
	};
	const c = colorMap[color] ?? colorMap.purple;

	return (
		<ContentCard variant="highlight" title={title} icon="sparkles" onMount={onComplete}>
			<div className={`rounded-md border ${c.border} ${c.bg} p-4`}>
				<div className="flex items-start gap-3">
					<div className={`mt-0.5 h-2 w-2 shrink-0 rounded-full ${c.accent}`} />
					<p className={`text-sm leading-relaxed ${c.text}`}>{message}</p>
				</div>
			</div>
		</ContentCard>
	);
}
