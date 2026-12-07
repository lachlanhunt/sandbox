import { addAllToSet } from "../utils/set.ts";

export type Node = string | number;
export type Connection = [Node, Node[]]; // [from, to[]]
export type Coordinates = { x: number; y: number };

export const parseConnections = (line: string): Connection => {
    const [from, to] = line.split("-");
    return [from, to.split(",")];
};

export const linkNodes = (graph: Map<Node, Set<Node>>, from: Node, to: Iterable<Node>) => {
    const toSet = graph.getOrInsertComputed(from, () => new Set<Node>());
    addAllToSet(toSet, to);
};

export const createGraph = (connections: Connection[]) => {
    const graph = new Map<Node, Set<Node>>();

    for (const [from, to] of connections) {
        linkNodes(graph, from, to);
        to.forEach((toNode) => linkNodes(graph, toNode, new Set([from])));
    }
    return graph;
};

/**
 * Breadth-first search
 * @param graph The graph to search
 * @param start The starting node
 * @param visit A callback function to execute for each visited node, returning true if the goal is reached
 * @returns An object containing the found node (or null if not found) and the parents map of each visited node
 */
export const bfs = (graph: Map<Node, Set<Node>>, start: Node, visit: (node: Node) => boolean) => {
    const queue: Node[] = [];
    const parents = new Map<Node, Node | null>();
    const distances = new Map<Node, number>();

    parents.set(start, null);
    distances.set(start, 0);
    queue.push(start);

    let node: Node | undefined;
    while ((node = queue.shift()) !== undefined) {
        const goalReached = visit(node);

        if (goalReached) {
            return { found: node, parents, distances };
        }

        const neighbours = graph.get(node) ?? new Set<Node>();

        for (const neighbour of neighbours) {
            if (!parents.has(neighbour)) {
                parents.set(neighbour, node);
                distances.set(neighbour, (distances.get(node) ?? 0) + 1);
                queue.push(neighbour);
            }
        }
    }
    return { found: null, parents, distances };
};

export const pathTo = (parents: Map<Node, Node | null>, node: Node): Node[] => {
    let current: Node | null = node;
    const path: Node[] = [];
    while (current) {
        path.push(current);
        current = parents.get(current) ?? null;
    }
    return path.reverse();
};

export const findNodesWithNConnections = (graph: Map<Node, Set<Node>>, n: number) =>
    Iterator.from(graph).filter(([, connections]) => connections.size === n);

// Determine adjacent corners in the square. Adjacent corners have a distance of graphSquareSize - 1 between them.
export const findAdjacentCorners = (cornersWithDistanceMaps: Map<Node, Map<Node, number>>, graphSquareSize: number) => {
    const adjacentCorners = new Map<Node, Set<Node>>();

    const corners = Array.from(cornersWithDistanceMaps.keys());
    for (const cornerA of corners) {
        for (const cornerB of corners) {
            if (cornerA !== cornerB) {
                const distance = cornersWithDistanceMaps.get(cornerA)?.get(cornerB) ?? Infinity;
                if (distance === graphSquareSize - 1) {
                    adjacentCorners.getOrInsertComputed(cornerA, () => new Set<Node>()).add(cornerB);
                }
            }
        }
    }

    return adjacentCorners;
};

export const gridCoordinatesFromCorners = (
    distanceMapA: Map<Node, number>,
    distanceMapB: Map<Node, number>,
    graphSquareSize: number,
) => {
    const nodes = Array.from(distanceMapA.keys());
    const relativeCoordinates = new Map<Node, { x: number; y: number }>();
    const edgeLength = graphSquareSize - 1;
    // column = (A - B + graphSquareSize - 1) / 2
    // row = (A + B - graphSquareSize - 1) / 2
    for (const node of nodes) {
        const A = distanceMapA.get(node) ?? 0;
        const B = distanceMapB.get(node) ?? 0;
        const x = (A - B + edgeLength) / 2;
        const y = (A + B - edgeLength) / 2;
        relativeCoordinates.set(node, { x, y });
    }

    return relativeCoordinates;
};

export const rotateCoordinates = (x: number, y: number, graphSquareSize: number, times = 1) => {
    times = times % 4;
    for (let i = 0; i < times; i++) {
        const temp = x;
        x = graphSquareSize - 1 - y;
        y = temp;
    }
    return { x, y };
};

export const flipCoordinates = ({ x, y }: Coordinates, graphSquareSize: number) => {
    return { x: graphSquareSize - 1 - x, y };
};

export const flipAndRotateCoordinates = ({ x, y }: Coordinates, graphSquareSize: number) => {
    // Rotate 90°, 180°, 270°
    const rotations = [0, 1, 2, 3].map((times) => rotateCoordinates(x, y, graphSquareSize, times));

    // Flip horizontally
    const { x: flippedX, y: flippedY } = flipCoordinates({ x, y }, graphSquareSize);

    const rotation2 = [0, 1, 2, 3].map((times) => rotateCoordinates(flippedX, flippedY, graphSquareSize, times));

    return [...rotations, ...rotation2];
};

/**
 *
 * @param param0 Grid position
 * @param param1 Target coordinates
 * @returns
 */
export const getOffsetFromCoordinates = ({ x, y }: Coordinates, { x: xCoord, y: yCoord }: Coordinates) => {
    return { offsetX: xCoord - x, offsetY: yCoord - y };
};

/**
 *
 * @param param0 Grid position
 * @param offsetX X offset
 * @param offsetY Y offset
 * @returns Transformed coordinates
 */
export const transformCoordinates = ({ x, y }: Coordinates, offsetX: number, offsetY: number) => {
    return { x: x + offsetX, y: y + offsetY };
};

export const compareCoordinates = (coordinates: Coordinates, expected: Coordinates) => {
    return coordinates.x === expected.x && coordinates.y === expected.y;
};
