import { readLines } from "../index.ts";
import { bfs, createGraph, findNodesWithNConnections, parseConnections } from "./day06.ts";

const lines = await readLines();

const connections = lines.map((line) => parseConnections(line));
const graph = createGraph(connections);

const graphSquareSize = Math.sqrt(graph.size);
const distanceToCenter = Math.floor(graphSquareSize / 2) * 2;

console.log(`Graph square size: ${graphSquareSize}`);

const corners = findNodesWithNConnections(graph, 2);
const cornerPathDistances = corners.map(([node]) => bfs(graph, node, () => false).distances);
const filteredCornerPathDistances = cornerPathDistances.map((distances) =>
    Iterator.from(distances).filter(([, distanceFromCorner]) => distanceFromCorner === distanceToCenter),
);

const lights = filteredCornerPathDistances.map((iterator) => new Set(new Map(iterator).keys()));

// Intersection of all lights arrays
const intersection = lights.reduce((acc, set) => {
    return acc.intersection(set);
});
console.log(`Part 1: Centre light is ${[...intersection][0]}`);
