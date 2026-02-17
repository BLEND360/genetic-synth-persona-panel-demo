import type { RendererProps } from "@blend/cinematic-engine";

/**
 * Example custom renderer — demonstrates the `RendererProps` pattern.
 *
 * Custom renderers receive `{ content, onComplete }`:
 * - `content` is the `PanelContent` object from the step's card definition.
 *   Cast it to your expected shape and read your custom fields.
 * - `onComplete` is optional — call it if your renderer has an async phase
 *   (animation, data loading) and needs to signal completion.
 *
 * Register this renderer in `App.tsx` via the `renderers` prop on `CinematicCanvas`.
 */

interface CustomContent {
	type: "custom";
	metric: string;
	value: string;
	description: string;
}

export function CustomRenderer({ content }: RendererProps) {
	const { metric, value, description } = content as unknown as CustomContent;

	return (
		<div className="flex flex-col items-center gap-4 rounded-lg border border-purple-200 bg-gradient-to-b from-purple-50 to-white p-8">
			<span className="text-xs font-semibold uppercase tracking-widest text-purple-500">{metric}</span>
			<span className="text-5xl font-bold text-purple-700">{value}</span>
			<p className="max-w-xs text-center text-sm leading-relaxed text-gray-600">{description}</p>
		</div>
	);
}
