import { createContext, useContext } from "react";
import { defaultTheme } from "./defaultTheme";
import type { EngineTheme } from "./types";

const EngineThemeContext = createContext<EngineTheme>(defaultTheme);

export const EngineThemeProvider = EngineThemeContext.Provider;

export function useEngineTheme(): EngineTheme {
	return useContext(EngineThemeContext);
}
