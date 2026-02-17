import { useEffect, useMemo, useState } from "react";

interface TypewriterResult {
	displayedText: string;
	isComplete: boolean;
}

export function useTypewriter(text: string, speed: number = 1, paused: boolean = false): TypewriterResult {
	const words = useMemo(() => text.split(/(\s+)/), [text]);
	const [wordIndex, setWordIndex] = useState(0);

	// Reset index when text changes
	// biome-ignore lint/correctness/useExhaustiveDependencies: text triggers reset intentionally
	useEffect(() => {
		setWordIndex(0);
	}, [text]);

	// Advance one word at a time using setTimeout
	useEffect(() => {
		if (wordIndex >= words.length) return;
		if (paused) return;

		const delayMs = Math.max(6, 12 / speed);
		const timer = setTimeout(() => {
			setWordIndex((prev) => prev + 1);
		}, delayMs);

		return () => clearTimeout(timer);
	}, [wordIndex, speed, words.length, paused]);

	const displayedText = words.slice(0, wordIndex).join("");
	const isComplete = words.length > 0 && wordIndex >= words.length;

	return { displayedText, isComplete };
}
