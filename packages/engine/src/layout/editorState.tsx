import { createContext, type Dispatch, type ReactNode, useCallback, useContext, useReducer } from "react";

// ── State ────────────────────────────────────────────────────────────
// Layout mode only concerns spatial data (positions + bounds).
// No semantic group operations (add/remove/rename/assign) live here.

export type LayoutEditorState = Record<string, never>;

function createInitialState(): LayoutEditorState {
	return {};
}

// ── Actions ──────────────────────────────────────────────────────────

interface RestoreAction {
	type: "RESTORE";
	state: LayoutEditorState;
}

type InternalAction = RestoreAction;

function internalReducer(_state: LayoutEditorState, action: InternalAction): LayoutEditorState {
	if (action.type === "RESTORE") return action.state;
	return _state;
}

// ── Context ──────────────────────────────────────────────────────────

const EditorStateCtx = createContext<LayoutEditorState | null>(null);
const EditorDispatchCtx = createContext<Dispatch<InternalAction> | null>(null);

export function LayoutEditorProvider({ children }: { children: ReactNode }) {
	const [state, dispatch] = useReducer(internalReducer, undefined, createInitialState);
	return (
		<EditorStateCtx.Provider value={state}>
			<EditorDispatchCtx.Provider value={dispatch}>{children}</EditorDispatchCtx.Provider>
		</EditorStateCtx.Provider>
	);
}

export function useEditorState(): LayoutEditorState {
	const ctx = useContext(EditorStateCtx);
	if (!ctx) throw new Error("useEditorState must be used within LayoutEditorProvider");
	return ctx;
}

/** Restore editor state directly (used by undo — bypasses before-dispatch hook). */
export function useEditorRestore(): (state: LayoutEditorState) => void {
	const dispatch = useContext(EditorDispatchCtx);
	if (!dispatch) throw new Error("useEditorRestore must be used within LayoutEditorProvider");
	return useCallback((state: LayoutEditorState) => dispatch({ type: "RESTORE", state }), [dispatch]);
}
