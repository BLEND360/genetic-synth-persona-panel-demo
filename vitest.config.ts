import { resolve } from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
	resolve: {
		alias: {
			"@": resolve(__dirname, "src"),
			"@blend/cinematic-engine": resolve(__dirname, "packages/engine/src/index.ts"),
		},
	},
	test: {
		environment: "jsdom",
		globals: true,
		include: ["src/**/*.test.{ts,tsx}", "packages/*/src/**/*.test.{ts,tsx}"],
		setupFiles: ["./test/setup.ts"],
		coverage: {
			provider: "v8",
			include: ["packages/engine/src/**/*.{ts,tsx}"],
			exclude: ["**/*.test.{ts,tsx}", "**/*.d.ts"],
		},
	},
});
