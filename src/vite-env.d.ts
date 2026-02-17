interface ImportMetaEnv {
	readonly VITE_LAYOUT_MODE?: string;
	readonly VITE_BASE_PATH?: string;
}

interface ImportMeta {
	readonly env: ImportMetaEnv;
}
