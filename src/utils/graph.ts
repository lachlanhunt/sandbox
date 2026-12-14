import { addAllToSet } from "./set.ts";

export type Node = string | number;
export type Connection = [Node, Node[]]; // [from, to[]]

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
 * Performs a breadth-first search on a graph starting from the given node.
 *
 * @param start The starting node
 * @param getNeighbours A function that returns the neighbours of a given node
 * @param visit A callback function to execute for each visited node, returning true if the goal is reached
 * @param toKey A function that returns a unique key for a given node
 * @returns An object containing the found node (or null if not found) and the parents map of each visited node
 */
export const bfs = <T, K>(
    start: T,
    getNeighbours: (node: T) => Iterable<T>,
    visit: (node: T) => boolean,
    toKey: (node: T) => K,
    { trackParents = false }: { trackParents?: boolean } = {},
) => {
    let queue: [T, number][] = [];
    const parents = new Map<K, T | null>();
    const seen = new Set<K>();

    const startKey = toKey(start);
    if (trackParents) {
        parents.set(startKey, null);
    }
    queue.push([start, 0]);
    seen.add(startKey);

    let head = 0;
    while (head < queue.length) {
        if (head % 1e6 === 0) {
            console.log(`Processing node ${head} of ${queue.length}...`);
            queue = queue.slice(head);
            head = 0;
        }
        const [node, distance] = queue[head++];
        const goalReached = visit(node);

        if (goalReached) {
            return { found: node, parents, distance };
        }

        const neighbours = getNeighbours(node);

        for (const neighbour of neighbours) {
            const neighbourKey = toKey(neighbour);
            if (!seen.has(neighbourKey)) {
                if (trackParents) {
                    parents.set(neighbourKey, node);
                }
                queue.push([neighbour, distance + 1]);
                seen.add(neighbourKey);
                if (seen.size % 1e6 === 0) {
                    console.log(`Visited ${seen.size} nodes so far...`);
                }
            }
        }
    }
    return { found: null, parents, distance: -1 };
};

/**
 * Performs an A* search on a graph starting from the given node.
 *
 * @param start The starting node
 * @param getNeighbours A function that returns the neighbours of a given node
 * @param visit A callback function to execute for each visited node, returning true if the goal is reached
 * @param toKey A function that returns a unique key for a given node
 * @returns An object containing the found node (or null if not found) and the parents map of each visited node
 */
export const aStar = <T, K>(
    start: T,
    getNeighbours: (node: T) => Iterable<T>,
    visit: (node: T, distance: number) => boolean,
    toKey: (node: T) => K,
    estimate: (node: T) => number,
    { trackParents = false }: { trackParents?: boolean } = {},
) => {
    const prioritisedQueue: [T, number, T | null][][] = [];
    const parents = new Map<K, T | null>();
    const seen = new Set<K>();

    const startKey = toKey(start);
    if (trackParents) {
        parents.set(startKey, null);
    }
    const startEstimate = estimate(start);
    prioritisedQueue[startEstimate] = [[start, 0, null]];

    let priority = startEstimate;
    while (priority < prioritisedQueue.length) {
        while (true) {
            const current = prioritisedQueue[priority]?.pop();
            if (!current) break;

            const [node, distance, parent] = current;
            const nodeKey = toKey(node);
            if (seen.has(nodeKey)) continue;

            seen.add(nodeKey);
            if (seen.size % 1e6 === 0) {
                console.log(`Visited ${seen.size} nodes so far...`);
            }

            if (trackParents) {
                parents.set(nodeKey, parent);
            }

            const goalReached = visit(node, distance);

            if (goalReached) {
                return { found: node, parents, distance };
            }

            const neighbours = getNeighbours(node);

            for (const neighbour of neighbours) {
                const neighbourKey = toKey(neighbour);
                if (!seen.has(neighbourKey)) {
                    const neighbourEstimate = estimate(neighbour);
                    const neighbourPriority = distance + 1 + neighbourEstimate;

                    prioritisedQueue[neighbourPriority] ??= [];
                    prioritisedQueue[neighbourPriority].push([neighbour, distance + 1, node]);
                }
            }
        }
        priority++;
    }
    return { found: null, parents, distance: -1 };
};

export const pathTo = <T, K>(parents: Map<K, T | null>, node: T, getKey: (node: T) => K): T[] => {
    let current: T | null = node;
    const path: T[] = [];
    while (current !== null) {
        path.push(current);
        current = parents.get(getKey(current)) ?? null;
    }
    return path.reverse();
};

export const findNodesWithNConnections = <T>(graph: Map<T, Set<T>>, n: number) =>
    Iterator.from(graph).filter(([, connections]) => connections.size === n);

// Determine adjacent corners in the square. Adjacent corners have a distance of graphSquareSize - 1 between them.
export const findAdjacentCorners = <T>(cornersWithDistanceMaps: Map<T, Map<T, number>>, graphSquareSize: number) => {
    const adjacentCorners = new Map<T, Set<T>>();

    const corners = Array.from(cornersWithDistanceMaps.keys());
    for (const cornerA of corners) {
        for (const cornerB of corners) {
            if (cornerA !== cornerB) {
                const distance = cornersWithDistanceMaps.get(cornerA)?.get(cornerB) ?? Infinity;
                if (distance === graphSquareSize - 1) {
                    adjacentCorners.getOrInsertComputed(cornerA, () => new Set<T>()).add(cornerB);
                }
            }
        }
    }

    return adjacentCorners;
};

export const gridCoordinatesFromCorners = <T>(
    distanceMapA: Map<T, number>,
    distanceMapB: Map<T, number>,
    graphSquareSize: number,
) => {
    const nodes = Array.from(distanceMapA.keys());
    const relativeCoordinates = new Map<T, { x: number; y: number }>();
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
