import { AnimatePresence, motion } from "framer-motion";
import { AudioLines } from "lucide-react";
import { useEngineStore } from "../../core/createStore";
import { cn } from "../../lib/cn";
import { useActiveStep } from "../../playback/selectors";
import { useEngineTheme } from "../../theme/ThemeContext";

const IDLE_MESSAGE = "Press \u25B6 at the top-right to start the demo, or click any node to explore.";

export function NarratorBubble() {
	const step = useActiveStep();
	const playbackMode = useEngineStore((s) => s.playbackMode);
	const { narrator } = useEngineTheme();
	const isIdle = playbackMode === "idle" && !step;
	const narratorText = step?.narrator ?? (isIdle ? IDLE_MESSAGE : null);
	const key = step?.id ?? (isIdle ? "idle" : "none");

	return (
		<div className="fixed left-4 top-16 z-30">
			<AnimatePresence mode="wait">
				{narratorText && (
					<motion.div
						key={key}
						initial={{ opacity: 0, x: -12 }}
						animate={{ opacity: 1, x: 0 }}
						exit={{ opacity: 0, x: -8 }}
						transition={{ duration: 0.3, ease: "easeOut" }}
						className="relative flex max-w-2xl items-center gap-3 overflow-hidden rounded-2xl px-5 py-3.5 shadow-2xl backdrop-blur-xl"
						style={{ background: narrator.background }}
					>
						{/* Icon */}
						<div
							className={cn(
								"flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br",
								narrator.iconGradient,
								narrator.iconShadow,
							)}
						>
							<AudioLines className="h-5 w-5 text-white" />
						</div>

						{/* Message */}
						<p className="text-[15px] leading-relaxed font-medium text-white/90">{narratorText}</p>

						{/* Shimmer sweep — plays once per message change (remounts with key) */}
						<div
							className="pointer-events-none absolute inset-0 animate-[narrator-shimmer_1.8s_ease-in-out_0.15s_1_both]"
							style={{
								backgroundImage:
									"linear-gradient(120deg, transparent 25%, rgba(255,255,255,0.18) 50%, transparent 75%)",
								backgroundSize: "200% 100%",
							}}
						/>
					</motion.div>
				)}
			</AnimatePresence>
		</div>
	);
}
