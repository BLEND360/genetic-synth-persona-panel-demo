import type { Step } from "@blend/cinematic-engine";
import { DEFAULT_VIEWPORT, erdEdgeDefs, erdNodes } from "@/components/renderers/erd/erdLayout";

export const sharedSteps: Step[] = [
	// ── Trunk (before the fork) ──────────────────────────────────
	{
		id: "connect",
		type: "setup",
		label: "Connect",
		description: "The agent connects to the data source and maps what's available.",
		next: ["explore"],
		panelWidth: 640,
		narrator: "The agent connects to the data source and scans the available tables.",
		cards: [
			{
				type: "thinking",
				text: "Connecting to the data source. Let me review what's available and plan my approach.",
			},
			{
				type: "observation",
				height: 480,
				content: { type: "schema", nodes: erdNodes, edgeDefs: erdEdgeDefs, defaultViewport: DEFAULT_VIEWPORT },
			},
		],
	},
	{
		id: "explore",
		type: "briefing",
		label: "Explore",
		description: "Key metrics at a glance — the agent surveys the landscape before choosing a path.",
		next: ["deep-dive", "quick-win", "showcase"],
		narrator: "The agent reviews baseline metrics and identifies two opportunities worth pursuing.",
		cards: [
			{
				type: "observation",
				content: {
					type: "stats",
					entries: [
						{
							label: "Total Records",
							value: "12.4K",
							trend: "up",
							trendValue: "+8%",
							status: "good",
							subtitle: "vs last month",
						},
						{
							label: "Active Users",
							value: "3,200",
							trend: "up",
							trendValue: "+12%",
							status: "good",
							subtitle: "monthly active",
						},
						{
							label: "Conversion",
							value: "4.2%",
							trend: "down",
							trendValue: "-0.3pts",
							status: "warn",
							subtitle: "needs attention",
						},
						{
							label: "Satisfaction",
							value: "92%",
							trend: "up",
							trendValue: "+2pts",
							status: "good",
							subtitle: "NPS survey",
						},
					],
				},
			},
			{
				type: "thinking",
				text: "Two things stand out: conversion is slipping, and there's a quick operational fix I can make. Let me tackle both.",
			},
		],
	},

	// ── Path A: Analysis ─────────────────────────────────────────
	{
		id: "deep-dive",
		type: "reasoning",
		label: "Deep Dive",
		description: "The agent analyzes the conversion trend in detail.",
		next: ["recommend"],
		group: "analysis",
		narrator: "The agent digs into the conversion data, looking for the root cause of the decline.",
		cards: [
			{
				type: "thinking",
				text: "Conversion dropped 0.3 points. Let me segment by channel to find where the drop is concentrated.",
			},
			{
				type: "result",
				content: {
					type: "chart",
					chartType: "bar",
					data: [
						{ channel: "Organic", current: 5.1, previous: 5.3 },
						{ channel: "Paid", current: 3.2, previous: 3.9 },
						{ channel: "Email", current: 6.8, previous: 6.7 },
						{ channel: "Social", current: 2.1, previous: 2.4 },
					],
				},
			},
		],
	},
	{
		id: "recommend",
		type: "action",
		label: "Recommendations",
		description: "The agent delivers a data-backed recommendation to improve conversion.",
		next: ["notify"],
		group: "analysis",
		narrator: "Paid search is the culprit. The agent recommends reallocating budget to higher-performing channels.",
		cards: [
			{
				type: "thinking",
				text: "Paid search is driving the decline — down 0.7pts while other channels held steady. Email is the strongest performer. I should recommend shifting budget accordingly.",
			},
			{
				type: "outcome",
				content: {
					type: "table",
					columns: ["Action", "Priority", "Expected Impact"],
					rows: [
						{ Action: "Shift 20% of paid budget to email", Priority: "High", "Expected Impact": "+0.4pts conversion" },
						{ Action: "Pause underperforming ad groups", Priority: "Medium", "Expected Impact": "-15% wasted spend" },
					],
				},
			},
		],
	},

	{
		id: "notify",
		type: "notification",
		label: "Notify Team",
		description: "The agent sends a Teams notification summarizing findings and recommendations.",
		next: [],
		group: "analysis",
		narrator: "The agent drafts a Teams message and notifies the marketing team with its recommendations.",
		cards: [
			{
				type: "teamsApproval",
				toolCallName: "send_teams_approval",
				toolCallDescription: "Routing recommendations to #marketing on Microsoft Teams...",
				channel: "#marketing",
				sender: "Analytics Agent",
				title: "Budget Reallocation Recommended",
				body: "Conversion analysis complete. Key findings:\n- Paid search down 0.7pts (largest drop)\n- Email channel outperforming at 6.8%\n\nRecommended actions:\n1. Shift 20% of paid budget to email\n2. Pause underperforming ad groups",
				footer: "Priority: HIGH — conversion declining for 3 consecutive weeks",
			},
			{
				type: "thinking",
				text: "Marketing team acknowledged. The recommendations are in their backlog for next sprint.",
			},
		],
	},

	// ── Path B: Quick Win ────────────────────────────────────────
	{
		id: "quick-win",
		type: "intelligence",
		label: "Quick Win",
		description: "The agent identifies and executes a low-effort, high-impact improvement.",
		next: ["apply-fix"],
		narrator:
			"Meanwhile, the agent spots an easy operational fix — a stale cache causing slow page loads for 12% of users.",
		cards: [
			{
				type: "thinking",
				text: "The latency spike correlates with a cache expiry misconfiguration. This is a quick fix with immediate impact.",
			},
			{
				type: "result",
				content: {
					type: "stats",
					entries: [
						{ label: "Affected Users", value: "12%", status: "warn", subtitle: "of total traffic" },
						{
							label: "Latency Reduction",
							value: "340ms",
							trend: "down",
							trendValue: "-62%",
							status: "good",
							subtitle: "p95 improvement",
						},
						{ label: "Fix Effort", value: "< 1h", subtitle: "config change" },
					],
				},
			},
		],
	},
	{
		id: "apply-fix",
		type: "integration",
		label: "Jira",
		description: "Create a ticket to track the cache fix and assign it to the ops team.",
		next: [],
		narrator:
			"The agent creates a Jira ticket to track the fix — assigning it to ops with all the diagnostic context attached.",
		cards: [
			{
				type: "execution",
				calls: [
					{
						id: "jira-connect",
						name: "connect_jira",
						description: "Connecting to Jira project OPS...",
					},
					{
						id: "jira-create",
						name: "create_jira_ticket",
						description: "Creating ticket with cache diagnostics attached...",
					},
				],
			},
			{
				type: "outcome",
				title: "Ticket Created",
				icon: "check",
				content: {
					type: "form",
					fields: [
						{ label: "Ticket", value: "OPS-1247" },
						{ label: "Summary", value: "CDN cache TTL misconfiguration — 12% of users affected" },
						{ label: "Assignee", value: "Platform Ops" },
						{ label: "Priority", value: "High" },
						{ label: "Status", value: "Open" },
					],
				},
			},
		],
	},

	// ── Path C: Custom Extension Showcase ────────────────────────
	{
		id: "showcase",
		type: "custom",
		label: "Extension Showcase",
		description: "Custom node, card, and renderer — all registered by the app, not the engine.",
		next: [],
		narrator:
			"This step demonstrates all three extension points: a custom node component, a custom card type, and a custom content renderer.",
		cards: [
			{
				type: "highlight",
				title: "Custom Extensions",
				message:
					"This card is rendered by HighlightCard — a custom card component registered via CardRegistryProvider. The engine doesn't know about it; your app teaches it.",
				color: "purple",
			},
			{
				type: "observation",
				content: {
					type: "custom",
					metric: "Extension Points",
					value: "3",
					description:
						"Custom nodes, custom cards, and custom renderers — each registered through the engine's provider API.",
				},
			},
		],
	},
];
