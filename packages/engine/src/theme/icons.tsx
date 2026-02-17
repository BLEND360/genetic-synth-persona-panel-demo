export function DatabaseIcon({ className }: { className?: string }) {
	return (
		<svg width="16" height="16" viewBox="0 0 16 16" fill="none" className={className}>
			<title>Database</title>
			<ellipse cx="8" cy="4" rx="5" ry="2" stroke="currentColor" strokeWidth="1.5" fill="none" />
			<path d="M3 4v8c0 1.1 2.24 2 5 2s5-.9 5-2V4" stroke="currentColor" strokeWidth="1.5" fill="none" />
			<path d="M3 8c0 1.1 2.24 2 5 2s5-.9 5-2" stroke="currentColor" strokeWidth="1.5" fill="none" />
		</svg>
	);
}

export function ChartIcon({ className }: { className?: string }) {
	return (
		<svg width="16" height="16" viewBox="0 0 16 16" fill="none" className={className}>
			<title>Dashboard</title>
			<rect x="2" y="8" width="3" height="6" rx="0.5" stroke="currentColor" strokeWidth="1.5" fill="none" />
			<rect x="6.5" y="5" width="3" height="9" rx="0.5" stroke="currentColor" strokeWidth="1.5" fill="none" />
			<rect x="11" y="2" width="3" height="12" rx="0.5" stroke="currentColor" strokeWidth="1.5" fill="none" />
		</svg>
	);
}

export function DiamondIcon({ className }: { className?: string }) {
	return (
		<svg width="16" height="16" viewBox="0 0 16 16" fill="none" className={className}>
			<title>Intelligence</title>
			<path
				d="M8 1.5L14.5 8L8 14.5L1.5 8L8 1.5Z"
				stroke="currentColor"
				strokeWidth="1.5"
				strokeLinejoin="round"
				fill="none"
			/>
			<path d="M5.5 8L7.5 6V10L5.5 8Z" fill="currentColor" />
			<path d="M8.5 5V11L10.5 8L8.5 5Z" fill="currentColor" />
		</svg>
	);
}

export function LightbulbIcon({ className }: { className?: string }) {
	return (
		<svg width="16" height="16" viewBox="0 0 16 16" fill="none" className={className}>
			<title>Reasoning</title>
			<path
				d="M6 12h4M6.5 13h3M8 1.5a4.5 4.5 0 00-2 8.53V11.5h4v-1.47A4.5 4.5 0 008 1.5z"
				stroke="currentColor"
				strokeWidth="1.5"
				strokeLinecap="round"
				strokeLinejoin="round"
				fill="none"
			/>
		</svg>
	);
}

export function SendIcon({ className }: { className?: string }) {
	return (
		<svg width="16" height="16" viewBox="0 0 16 16" fill="none" className={className}>
			<title>Action</title>
			<path
				d="M14 2L7 9M14 2L9.5 14L7 9M14 2L2 6.5L7 9"
				stroke="currentColor"
				strokeWidth="1.5"
				strokeLinecap="round"
				strokeLinejoin="round"
				fill="none"
			/>
		</svg>
	);
}

export function StarIcon({ className }: { className?: string }) {
	return (
		<svg width="16" height="16" viewBox="0 0 16 16" fill="none" className={className}>
			<title>Priorities</title>
			<path
				d="M8 1l2 4 4.5.7-3.25 3.2.75 4.6L8 11.3 3.95 13.5l.75-4.6L1.5 5.7 6 5z"
				stroke="currentColor"
				strokeWidth="1.3"
				strokeLinejoin="round"
				fill="none"
			/>
		</svg>
	);
}

export function TargetIcon({ className }: { className?: string }) {
	return (
		<svg width="16" height="16" viewBox="0 0 16 16" fill="none" className={className}>
			<title>Focus</title>
			<circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.5" fill="none" />
			<circle cx="8" cy="8" r="2" stroke="currentColor" strokeWidth="1.5" fill="none" />
			<path d="M8 1v2M8 13v2M1 8h2M13 8h2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
		</svg>
	);
}

export function CircleIcon({ className }: { className?: string }) {
	return (
		<svg width="16" height="16" viewBox="0 0 16 16" fill="none" className={className}>
			<title>Step</title>
			<circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5" fill="none" />
		</svg>
	);
}

export function BellIcon({ className }: { className?: string }) {
	return (
		<svg width="16" height="16" viewBox="0 0 16 16" fill="none" className={className}>
			<title>Notification</title>
			<path
				d="M6 13a2 2 0 004 0M8 1.5a4 4 0 00-4 4c0 2-1 3.5-1.5 4.5h11C13 9 12 7.5 12 5.5a4 4 0 00-4-4z"
				stroke="currentColor"
				strokeWidth="1.3"
				strokeLinecap="round"
				strokeLinejoin="round"
				fill="none"
			/>
		</svg>
	);
}

export function PlugIcon({ className }: { className?: string }) {
	return (
		<svg width="16" height="16" viewBox="0 0 16 16" fill="none" className={className}>
			<title>Integration</title>
			<path d="M6 3V1.5M10 3V1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
			<path d="M4 3h8v4a4 4 0 01-8 0V3z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" fill="none" />
			<path d="M8 11v3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
		</svg>
	);
}

export function OptionsIcon({ className }: { className?: string }) {
	return (
		<svg width="16" height="16" viewBox="0 0 16 16" fill="none" className={className}>
			<title>Options</title>
			<rect x="1.5" y="2" width="5" height="12" rx="1" stroke="currentColor" strokeWidth="1.3" fill="none" />
			<rect x="9.5" y="2" width="5" height="12" rx="1" stroke="currentColor" strokeWidth="1.3" fill="none" />
			<path
				d="M3.5 5.5h1M3.5 7.5h1M3.5 9.5h1M11.5 5.5h1M11.5 7.5h1M11.5 9.5h1"
				stroke="currentColor"
				strokeWidth="1"
				strokeLinecap="round"
			/>
		</svg>
	);
}

export function DecisionIcon({ className }: { className?: string }) {
	return (
		<svg width="16" height="16" viewBox="0 0 16 16" fill="none" className={className}>
			<title>Decision</title>
			<path
				d="M8 1.5L14.5 8L8 14.5L1.5 8L8 1.5Z"
				stroke="currentColor"
				strokeWidth="1.3"
				strokeLinejoin="round"
				fill="none"
			/>
			<path
				d="M5.5 8L7 9.5L10.5 6"
				stroke="currentColor"
				strokeWidth="1.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	);
}
