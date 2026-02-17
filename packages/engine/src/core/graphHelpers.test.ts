import { describe, expect, it } from "vitest";
import type { Step } from "../types";
import {
	getActiveGroup,
	getAncestors,
	getConnectedBranch,
	getDescendants,
	getGroupStepIds,
	getRootId,
} from "./graphHelpers";

// ---------------------------------------------------------------------------
// Fixture: a small DAG
//
//   root -> a -> b
//             -> c (group: "G1")
//                  -> d (group: "G1")
// ---------------------------------------------------------------------------

function makeGraph(): Record<string, Step> {
	return {
		root: { id: "root", type: "step", label: "Root", description: "", next: ["a"], cards: [], narrator: "" },
		a: { id: "a", type: "step", label: "A", description: "", next: ["b", "c"], cards: [], narrator: "" },
		b: { id: "b", type: "step", label: "B", description: "", next: [], cards: [], narrator: "" },
		c: {
			id: "c",
			type: "step",
			label: "C",
			description: "",
			next: ["d"],
			group: "G1",
			cards: [],
			narrator: "",
		},
		d: {
			id: "d",
			type: "step",
			label: "D",
			description: "",
			next: [],
			group: "G1",
			cards: [],
			narrator: "",
		},
	};
}

// ---------------------------------------------------------------------------
// getRootId
// ---------------------------------------------------------------------------

describe("getRootId", () => {
	it("finds the root node (not targeted by any next)", () => {
		expect(getRootId(makeGraph())).toBe("root");
	});

	it("throws on empty graph", () => {
		expect(() => getRootId({})).toThrow("No root node");
	});

	it("works with a single-node graph", () => {
		const graph: Record<string, Step> = {
			only: { id: "only", type: "step", label: "Only", description: "", next: [], cards: [], narrator: "" },
		};
		expect(getRootId(graph)).toBe("only");
	});
});

// ---------------------------------------------------------------------------
// getAncestors
// ---------------------------------------------------------------------------

describe("getAncestors", () => {
	it("returns empty array for root node", () => {
		expect(getAncestors(makeGraph(), "root")).toEqual([]);
	});

	it("returns direct parent", () => {
		const ancestors = getAncestors(makeGraph(), "a");
		expect(ancestors).toContain("root");
		expect(ancestors).toHaveLength(1);
	});

	it("returns full ancestor chain", () => {
		const ancestors = getAncestors(makeGraph(), "d");
		expect(ancestors).toContain("root");
		expect(ancestors).toContain("a");
		expect(ancestors).toContain("c");
		expect(ancestors).not.toContain("d");
	});

	it("does not include siblings", () => {
		const ancestors = getAncestors(makeGraph(), "b");
		expect(ancestors).not.toContain("c");
		expect(ancestors).not.toContain("d");
	});

	it("handles cycles without infinite loop", () => {
		const graph: Record<string, Step> = {
			x: { id: "x", type: "step", label: "X", description: "", next: ["y"], cards: [], narrator: "" },
			y: { id: "y", type: "step", label: "Y", description: "", next: ["x"], cards: [], narrator: "" },
		};
		const ancestors = getAncestors(graph, "x");
		expect(ancestors).toContain("y");
	});
});

// ---------------------------------------------------------------------------
// getActiveGroup
// ---------------------------------------------------------------------------

describe("getActiveGroup", () => {
	it("returns step's own group", () => {
		expect(getActiveGroup(makeGraph(), "c")).toBe("G1");
	});

	it("returns undefined for ungrouped steps with no grouped ancestors", () => {
		expect(getActiveGroup(makeGraph(), "root")).toBeUndefined();
	});

	it("walks ancestors to find nearest group", () => {
		expect(getActiveGroup(makeGraph(), "d")).toBe("G1");
	});

	it("returns undefined for step with only ungrouped ancestors", () => {
		expect(getActiveGroup(makeGraph(), "b")).toBeUndefined();
	});
});

// ---------------------------------------------------------------------------
// getGroupStepIds
// ---------------------------------------------------------------------------

describe("getGroupStepIds", () => {
	it("returns all steps in named group", () => {
		const ids = getGroupStepIds(makeGraph(), "G1");
		expect(ids).toContain("c");
		expect(ids).toContain("d");
		expect(ids).toHaveLength(2);
	});

	it("returns empty array for non-existent group", () => {
		expect(getGroupStepIds(makeGraph(), "nonexistent")).toEqual([]);
	});

	it("returns ungrouped steps when group is undefined", () => {
		const ids = getGroupStepIds(makeGraph(), undefined);
		expect(ids).toContain("root");
		expect(ids).toContain("a");
		expect(ids).toContain("b");
		expect(ids).not.toContain("c");
		expect(ids).not.toContain("d");
	});
});

// ---------------------------------------------------------------------------
// getDescendants
// ---------------------------------------------------------------------------

describe("getDescendants", () => {
	it("returns empty array for leaf node", () => {
		expect(getDescendants(makeGraph(), "b")).toEqual([]);
	});

	it("returns all reachable nodes from root", () => {
		const desc = getDescendants(makeGraph(), "root");
		expect(desc).toContain("a");
		expect(desc).toContain("b");
		expect(desc).toContain("c");
		expect(desc).toContain("d");
		expect(desc).not.toContain("root");
	});

	it("returns only downstream nodes from a branch point", () => {
		const desc = getDescendants(makeGraph(), "a");
		expect(desc).toContain("b");
		expect(desc).toContain("c");
		expect(desc).toContain("d");
		expect(desc).not.toContain("root");
		expect(desc).not.toContain("a");
	});

	it("returns only the sub-branch below a mid-node", () => {
		const desc = getDescendants(makeGraph(), "c");
		expect(desc).toContain("d");
		expect(desc).not.toContain("root");
		expect(desc).not.toContain("a");
		expect(desc).not.toContain("b");
	});

	it("handles cycles without infinite loop", () => {
		const graph: Record<string, Step> = {
			x: { id: "x", type: "step", label: "X", description: "", next: ["y"], cards: [], narrator: "" },
			y: { id: "y", type: "step", label: "Y", description: "", next: ["x"], cards: [], narrator: "" },
		};
		const desc = getDescendants(graph, "x");
		expect(desc).toContain("y");
	});
});

// ---------------------------------------------------------------------------
// getConnectedBranch
// ---------------------------------------------------------------------------

describe("getConnectedBranch", () => {
	it("returns the whole graph from root", () => {
		const branch = getConnectedBranch(makeGraph(), "root");
		expect(branch).toContain("root");
		expect(branch).toContain("a");
		expect(branch).toContain("b");
		expect(branch).toContain("c");
		expect(branch).toContain("d");
	});

	it("returns ancestors + self + descendants for a mid-node", () => {
		const branch = getConnectedBranch(makeGraph(), "c");
		expect(branch).toContain("root");
		expect(branch).toContain("a");
		expect(branch).toContain("c");
		expect(branch).toContain("d");
		// b is a sibling branch — excluded
		expect(branch).not.toContain("b");
	});

	it("returns ancestors + self for a leaf", () => {
		const branch = getConnectedBranch(makeGraph(), "b");
		expect(branch).toContain("root");
		expect(branch).toContain("a");
		expect(branch).toContain("b");
		// c/d are on the other branch
		expect(branch).not.toContain("c");
		expect(branch).not.toContain("d");
	});

	it("includes both sub-branches when clicking their common ancestor", () => {
		const branch = getConnectedBranch(makeGraph(), "a");
		expect(branch).toContain("root");
		expect(branch).toContain("a");
		expect(branch).toContain("b");
		expect(branch).toContain("c");
		expect(branch).toContain("d");
	});
});
