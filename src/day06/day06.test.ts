import { describe, expect, it } from "vitest";
import {
    bfs,
    createGraph,
    findAdjacentCorners,
    findNodesWithNConnections,
    flipAndRotateCoordinates,
    gridCoordinatesFromCorners,
    linkNodes,
    parseConnections,
    pathTo,
    type Node,
} from "./day06.ts";

/**
 * 4--9--2
 * |  |  |
 * 1--6--5
 * |  |  |
 * 3--8--7
 */
const sample = `7-8
6-9,8
1-4,6
5-7,6,2
9-2,4
3-1
8-3`.split("\n");

describe("Day 06", () => {
    it("should parse connections", () => {
        expect(parseConnections(sample[0])).toEqual(["7", ["8"]]);
        expect(parseConnections(sample[1])).toEqual(["6", ["9", "8"]]);
        expect(parseConnections(sample[2])).toEqual(["1", ["4", "6"]]);
        expect(parseConnections(sample[3])).toEqual(["5", ["7", "6", "2"]]);
        expect(parseConnections(sample[4])).toEqual(["9", ["2", "4"]]);
        expect(parseConnections(sample[5])).toEqual(["3", ["1"]]);
        expect(parseConnections(sample[6])).toEqual(["8", ["3"]]);
    });

    it("should link nodes correctly", () => {
        const graph = new Map<Node, Set<Node>>();

        linkNodes(graph, "6", ["8", "9"]);
        expect(graph.get("6")).toEqual(new Set(["8", "9"]));
        linkNodes(graph, "6", ["7"]);
        expect(graph.get("6")).toEqual(new Set(["8", "9", "7"]));
    });

    it("should create a graph from connections", () => {
        const connections = sample.map((line) => parseConnections(line));
        const graph = createGraph(connections);
        expect(graph.get("1")).toEqual(new Set(["3", "4", "6"]));
        expect(graph.get("2")).toEqual(new Set(["5", "9"]));
        expect(graph.get("3")).toEqual(new Set(["1", "8"]));
        expect(graph.get("4")).toEqual(new Set(["1", "9"]));
        expect(graph.get("5")).toEqual(new Set(["2", "6", "7"]));
        expect(graph.get("6")).toEqual(new Set(["1", "5", "9", "8"]));
        expect(graph.get("7")).toEqual(new Set(["5", "8"]));
        expect(graph.get("8")).toEqual(new Set(["3", "6", "7"]));
        expect(graph.get("9")).toEqual(new Set(["2", "4", "6"]));

        expect(graph.size).toBe(9);
    });

    it("should find paths using BFS from corner node 4 to 7", () => {
        const connections = sample.map((line) => parseConnections(line));
        const graph = createGraph(connections);
        const { found, parents } = bfs(graph, "4", (node) => node === "7");
        expect(found).toBe("7");
        const path = pathTo(parents, "7");
        expect(path).toHaveLength(5);
        expect(path[0]).toBe("4");
        expect(path[path.length - 1]).toBe("7");
    });

    it("should find paths using BFS from edge node 1 to 5", () => {
        const connections = sample.map((line) => parseConnections(line));
        const graph = createGraph(connections);
        const { found, parents } = bfs(graph, "1", (node) => node === "5");
        expect(found).toBe("5");
        const path = pathTo(parents, "5");
        expect(path).toEqual(["1", "6", "5"]);
    });

    it("should find nodes with a specific number of connections", () => {
        const connections = sample.map((line) => parseConnections(line));
        const graph = createGraph(connections);
        const nodeWithTwoConnections = findNodesWithNConnections(graph, 2);
        expect([...nodeWithTwoConnections]).toHaveLength(4);
    });

    it("should calculate distances correctly using BFS", () => {
        const connections = sample.map((line) => parseConnections(line));
        const graph = createGraph(connections);
        const { distances } = bfs(graph, "1", () => false);
        expect(distances.get("1")).toBe(0);
        expect(distances.get("3")).toBe(1);
        expect(distances.get("6")).toBe(1);
        expect(distances.get("5")).toBe(2);
    });

    it("should find adjacent corners", () => {
        const connections = sample.map((line) => parseConnections(line));
        const graph = createGraph(connections);
        const graphSquareSize = Math.sqrt(graph.size);
        const corners = findNodesWithNConnections(graph, 2).toArray();
        const cornerPathDistances = corners.map(([node]) => bfs(graph, node, () => false).distances);

        const cornersWithDistanceMaps = new Map(corners.map(([node], i) => [node, cornerPathDistances[i]]));
        const adjacentCorners = findAdjacentCorners(cornersWithDistanceMaps, graphSquareSize);

        /**
         * 4--9--2
         * |  |  |
         * 1--6--5
         * |  |  |
         * 3--8--7
         */
        expect(adjacentCorners.get("2")).toEqual(new Set(["4", "7"])); // Corner 2 adjacent to 4 and 7
        expect(adjacentCorners.get("3")).toEqual(new Set(["4", "7"])); // Corner 3 adjacent to 4 and 7
        expect(adjacentCorners.get("4")).toEqual(new Set(["2", "3"])); // Corner 4 adjacent to 2 and 3
        expect(adjacentCorners.get("7")).toEqual(new Set(["2", "3"])); // Corner 7 adjacent to 2 and 3
        expect(adjacentCorners.size).toEqual(4);
    });

    it("should calculate grid coordinates from corners correctly", () => {
        const connections = sample.map((line) => parseConnections(line));
        const graph = createGraph(connections);
        const graphSquareSize = Math.sqrt(graph.size);
        const corners = findNodesWithNConnections(graph, 2).toArray();
        const cornerPathDistances = corners.map(([node]) => bfs(graph, node, () => false).distances);

        const cornersWithDistanceMaps = new Map(corners.map(([node], i) => [node, cornerPathDistances[i]]));
        const adjacentCorners = findAdjacentCorners(cornersWithDistanceMaps, graphSquareSize);

        const [cornerA] = corners.map(([node]) => node);
        const cornerB = adjacentCorners.get(cornerA)!.values().next().value!;

        const relativeCoordinates = gridCoordinatesFromCorners(
            cornersWithDistanceMaps.get(cornerA)!,
            cornersWithDistanceMaps.get(cornerB)!,
            graphSquareSize,
        );

        expect(relativeCoordinates.get(cornerA)).toEqual({ x: 0, y: 0 });
        expect(relativeCoordinates.get(cornerB)).toEqual({ x: graphSquareSize - 1, y: 0 });
        expect(relativeCoordinates.get("6")).toEqual({ x: 1, y: 1 });
    });

    // Flip and rotate coordinates test
    it("should flip and rotate coordinates correctly", () => {
        const graphSquareSize = 3;
        const x = 0;
        const y = 0;

        const transformations = flipAndRotateCoordinates({ x, y }, graphSquareSize);
        expect(transformations).toContainEqual({ x: 0, y: 0 }); // Original
        expect(transformations).toContainEqual({ x: 0, y: 2 }); // Rotated 180° should be the same for center
        expect(transformations).toContainEqual({ x: 2, y: 2 }); // Flipped and rotated 180° should be the same for center
        expect(transformations).toContainEqual({ x: 2, y: 0 }); // Flipped and rotated 180° should be the same for center
        expect(transformations).toHaveLength(8); // 4 rotations + 4 flipped rotations
    });
});
