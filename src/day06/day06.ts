import { addAllToSet } from "../utils/set.ts";

export type Node = string | number;
export type Connection = [Node, Node[]]; // [from, to[]]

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
