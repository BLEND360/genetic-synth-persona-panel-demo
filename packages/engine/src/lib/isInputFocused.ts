/** Returns true if the keyboard event target is an input/textarea/select element. */
export function isInputFocused(e: KeyboardEvent): boolean {
	const tag = (e.target as HTMLElement).tagName;
	return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
}
