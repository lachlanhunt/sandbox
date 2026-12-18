import { describe, expect, it } from "vitest";
import { bfs, pathTo } from "./graph.ts";

// Two routes from A to E: A-B-C-D-E (4 steps) and A-F-E (2 steps).
const graph = new Map<string, string[]>([
    ["A", ["B", "F"]],
    ["B", ["A", "C"]],
    ["C", ["B", "D"]],
    ["D", ["C", "E"]],
    ["E", ["D", "F"]],
    ["F", ["A", "E"]],
]);
const getNeighbours = (node: string) => graph.get(node) ?? [];
const toKey = (node: string) => node;

describe("bfs", () => {
    it("should find the shortest distance to the goal", () => {
        const { found, distance } = bfs("A", getNeighbours, (node) => node === "E", toKey);
        expect(found).toBe("E");
        expect(distance).toBe(2);
    });

    it("should record parents that trace the shortest path", () => {
        const { found, parents } = bfs("A", getNeighbours, (node) => node === "E", toKey, { trackParents: true });
        expect(found).toBe("E");
        expect(pathTo(parents, "E", toKey)).toEqual(["A", "F", "E"]);
    });

    it("should pass each node's distance to visit", () => {
        const distances = new Map<string, number>();
        bfs(
            "A",
            getNeighbours,
            (node, distance) => {
                distances.set(node, distance);
                return false;
            },
            toKey,
        );
        expect(Object.fromEntries(distances)).toEqual({ A: 0, B: 1, F: 1, C: 2, E: 2, D: 3 });
    });

    it("should report when the goal can't be reached", () => {
        const { found, distance } = bfs("A", getNeighbours, (node) => node === "Z", toKey);
        expect(found).toBeNull();
        expect(distance).toBe(-1);
    });
});
