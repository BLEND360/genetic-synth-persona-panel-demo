import { describe, expect, it } from "vitest";
import type { Step } from "../types";
import { NODE_W, resolveLayout } from "./resolveLayout";

// ---------------------------------------------------------------------------
// Fixture: 3 steps, 2 in a group
//
//   root -> a (group: "G1") -> b (group: "G1")
// ---------------------------------------------------------------------------

function makeGraph(): Record<string, Step> {
	return {
		root: { id: "root", type: "step", label: "Root", description: "", next: ["a"], cards: [], narrator: "" },
		a: {
			id: "a",
			type: "step",
			label: "A",
			description: "",
			next: ["b"],
			group: "G1",
			cards: [],
			narrator: "",
		},
		b: {
			id: "b",
			type: "step",
			label: "B",
			description: "",
			next: [],
			group: "G1",
			cards: [],
			narrator: "",
		},
	};
}

const positions: Record<string, { x: number; y: number }> = {
	root: { x: 0, y: 0 },
	a: { x: 300, y: 0 },
	b: { x: 600, y: 0 },
};

const groupDefs = { G1: { id: "G1", label: "Group 1" } };

describe("resolveLayout", () => {
	it("produces correct number of nodes (steps only, no group nodes)", () => {
		const result = resolveLayout(makeGraph(), positions, groupDefs);
		expect(result.nodes).toHaveLength(3);
	});

	it("node positions match stored positions directly (top-left)", () => {
		const result = resolveLayout(makeGraph(), positions, groupDefs);
		const rootNode = result.nodes.find((n) => n.id === "root");
		expect(rootNode?.position).toEqual({ x: 0, y: 0 });
		const aNode = result.nodes.find((n) => n.id === "a");
		expect(aNode?.position).toEqual({ x: 300, y: 0 });
	});

	it("edges connect based on step.next", () => {
		const result = resolveLayout(makeGraph(), positions, groupDefs);
		expect(result.edges).toHaveLength(2);
		expect(result.edges.find((e) => e.source === "root" && e.target === "a")).toBeTruthy();
		expect(result.edges.find((e) => e.source === "a" && e.target === "b")).toBeTruthy();
	});

	it("computes group bounding boxes with label from Group definition", () => {
		const result = resolveLayout(makeGraph(), positions, groupDefs);
		expect(result.groups).toHaveLength(1);
		const group = result.groups[0];
		expect(group.label).toBe("Group 1");
		expect(group.id).toBe("group:G1");
		// Group should contain both a (300,0) and b (600,0)
		expect(group.x).toBeLessThanOrEqual(300);
		expect(group.width).toBeGreaterThanOrEqual(NODE_W);
	});

	it("falls back to key as label when group definition is missing", () => {
		const result = resolveLayout(makeGraph(), positions, {});
		expect(result.groups).toHaveLength(1);
		const group = result.groups[0];
		expect(group.label).toBe("G1");
		expect(group.id).toBe("group:G1");
	});

	it("absolutePositions map is populated", () => {
		const result = resolveLayout(makeGraph(), positions, groupDefs);
		expect(result.absolutePositions.size).toBe(3);
		expect(result.absolutePositions.get("root")).toEqual({ x: 0, y: 0 });
	});

	it("uses default position for missing entries", () => {
		const result = resolveLayout(makeGraph(), { root: { x: 10, y: 20 } }, groupDefs);
		const aNode = result.nodes.find((n) => n.id === "a");
		expect(aNode?.position).toEqual({ x: 0, y: 0 });
	});

	it("uses groupBounds when provided as 4th param", () => {
		const bounds = { G1: { x: 100, y: 100, width: 500, height: 300 } };
		const result = resolveLayout(makeGraph(), positions, groupDefs, bounds);
		const group = result.groups.find((g) => g.id === "group:G1");
		expect(group?.x).toBe(100);
		expect(group?.y).toBe(100);
		expect(group?.width).toBe(500);
		expect(group?.label).toBe("Group 1");
	});

	it("node data contains label, stepType, and group", () => {
		const result = resolveLayout(makeGraph(), positions, groupDefs);
		const aNode = result.nodes.find((n) => n.id === "a");
		expect(aNode?.data.label).toBe("A");
		expect(aNode?.data.stepType).toBe("step");
		expect(aNode?.data.group).toBe("G1");
	});

	it("handles graph with no groups", () => {
		const graph: Record<string, Step> = {
			x: { id: "x", type: "step", label: "X", description: "", next: [], cards: [], narrator: "" },
		};
		const result = resolveLayout(graph, { x: { x: 0, y: 0 } }, {});
		expect(result.groups).toHaveLength(0);
	});

	it("edges have correct id format", () => {
		const result = resolveLayout(makeGraph(), positions, groupDefs);
		const edge = result.edges.find((e) => e.source === "root");
		expect(edge?.id).toBe("root->a");
	});
});
