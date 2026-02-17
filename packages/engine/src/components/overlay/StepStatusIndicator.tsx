import { AnimatePresence, motion } from "framer-motion";
import { useEngineStore } from "../../core/createStore";

export function StepStatusIndicator() {
	const cardsRevealed = useEngineStore((s) => s.cardsRevealed);
	const isRevisit = useEngineStore((s) => s.isRevisit);

	// On revisit, all cards are already revealed — show completed state instantly
	if (isRevisit) {
		return <CompletedBadge />;
	}

	return (
		<AnimatePresence mode="wait">
			{cardsRevealed ? (
				<motion.div
					key="done"
					initial={{ opacity: 0, scale: 0.8 }}
					animate={{ opacity: 1, scale: 1 }}
					transition={{ duration: 0.2 }}
				>
					<CompletedBadge />
				</motion.div>
			) : (
				<motion.div
					key="loading"
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					exit={{ opacity: 0 }}
					transition={{ duration: 0.15 }}
					className="flex items-center gap-1.5"
				>
					<Spinner />
					<span className="text-xs text-gray-400">Processing</span>
				</motion.div>
			)}
		</AnimatePresence>
	);
}

function Spinner() {
	return (
		<svg width="14" height="14" viewBox="0 0 14 14" className="animate-spin text-gray-400">
			<title>Loading</title>
			<circle cx="7" cy="7" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.25" />
			<path
				d="M7 1.5 A5.5 5.5 0 0 1 12.5 7"
				fill="none"
				stroke="currentColor"
				strokeWidth="1.5"
				strokeLinecap="round"
			/>
		</svg>
	);
}

function CompletedBadge() {
	return (
		<div className="flex items-center gap-1.5">
			<svg width="14" height="14" viewBox="0 0 14 14" className="text-emerald-500">
				<title>Complete</title>
				<circle cx="7" cy="7" r="6" fill="none" stroke="currentColor" strokeWidth="1.2" opacity="0.3" />
				<path
					d="M4 7.2 L6 9.2 L10 5"
					fill="none"
					stroke="currentColor"
					strokeWidth="1.5"
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
			</svg>
			<span className="text-xs text-gray-400">Done</span>
		</div>
	);
}
