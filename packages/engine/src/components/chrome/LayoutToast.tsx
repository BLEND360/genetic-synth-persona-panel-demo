import { useEffect, useState } from "react";
import { cn } from "../../lib/cn";

type Listener = (msg: string) => void;
let listener: Listener | null = null;

/** Fire-and-forget: shows a toast in the LayoutToast component (if mounted). */
export function showLayoutToast(message: string): void {
	listener?.(message);
}

/** Fixed-position toast bar — registers as the single pub/sub listener on mount. */
export function LayoutToast() {
	const [message, setMessage] = useState<string | null>(null);
	const [visible, setVisible] = useState(false);

	useEffect(() => {
		listener = (msg) => {
			setMessage(msg);
			setVisible(true);
			const id = setTimeout(() => setVisible(false), 2500);
			return () => clearTimeout(id);
		};
		return () => {
			listener = null;
		};
	}, []);

	if (!message) return null;

	return (
		<div
			className={cn(
				"fixed bottom-6 left-1/2 z-50 -translate-x-1/2",
				"flex items-center gap-2 rounded-lg bg-gray-800 px-4 py-2.5",
				"text-sm text-white shadow-lg",
				"transition-all duration-300",
				visible ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0",
			)}
			onTransitionEnd={() => {
				if (!visible) setMessage(null);
			}}
		>
			<svg className="h-4 w-4 text-emerald-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
				<path
					fillRule="evenodd"
					d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
					clipRule="evenodd"
				/>
			</svg>
			{message}
		</div>
	);
}
