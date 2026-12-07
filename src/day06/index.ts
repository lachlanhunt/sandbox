import { readLines } from "../index.ts";
import { zip } from "../utils/zip.ts";
import {
    bfs,
    compareCoordinates,
    createGraph,
    findAdjacentCorners,
    findNodesWithNConnections,
    flipAndRotateCoordinates,
    getOffsetFromCoordinates,
    gridCoordinatesFromCorners,
    parseConnections,
    transformCoordinates,
} from "./day06.ts";

const lines = await readLines();

const connections = lines.map((line) => parseConnections(line));
const graph = createGraph(connections);

const graphSquareSize = Math.sqrt(graph.size);
const distanceToCenter = Math.floor(graphSquareSize / 2) * 2;

console.log(`Graph square size: ${graphSquareSize}`);

const corners = findNodesWithNConnections(graph, 2).toArray();
const cornerPathDistances = corners.map(([node]) => bfs(graph, node, () => false).distances);
// Part 1
const filteredCornerPathDistances = cornerPathDistances.map((distances) =>
    Iterator.from(distances).filter(([, distanceFromCorner]) => distanceFromCorner === distanceToCenter),
);

const lights = filteredCornerPathDistances.map((iterator) => new Set(new Map(iterator).keys()));

// Intersection of all lights arrays
const intersection = lights.reduce((acc, set) => {
    return acc.intersection(set);
});
console.log(`Part 1: Centre light is ${[...intersection][0]}`);

// Part 2
const cornersWithDistanceMaps = new Map(corners.map(([node], i) => [node, cornerPathDistances[i]]));

const adjacentCorners = findAdjacentCorners(cornersWithDistanceMaps, graphSquareSize);

const [cornerA] = corners.map(([node]) => node);
const cornerB = adjacentCorners.get(cornerA)!.values().next().value!;

const relativeCoordinates = gridCoordinatesFromCorners(
    cornersWithDistanceMaps.get(cornerA)!,
    cornersWithDistanceMaps.get(cornerB)!,
    graphSquareSize,
);

const filteredRelativeCoordinates = new Map(
    relativeCoordinates.entries().filter(([node]) => ["1", "2", "3", "2026"].includes(String(node))),
);

const transformations = new Map(
    filteredRelativeCoordinates
        .entries()
        .map(([node, coordinates]) => [node, flipAndRotateCoordinates(coordinates, graphSquareSize)]),
);

// Puzzle instructions:
// The light with ID 1 goes at coordinates 47,30.
// The light with ID 2 goes at coordinates 29,59.
// The light with ID 3 goes at coordinates 56,35.

const offsets = transformations.get("1")!.map((position) => getOffsetFromCoordinates(position, { x: 47, y: 30 }));

// Apply offsets to all transformations using transformCoordinates
const transformedCoordinates = new Map(
    transformations
        .entries()
        .map(
            ([node, positions]) =>
                [
                    node,
                    positions.map((position, i) =>
                        transformCoordinates(position, offsets[i].offsetX, offsets[i].offsetY),
                    ),
                ] as const,
        ),
);

const [...zippedCoordinates] = zip([
    transformedCoordinates.get("1")!,
    transformedCoordinates.get("2")!,
    transformedCoordinates.get("3")!,
    transformedCoordinates.get("2026")!,
]);

const expectedCoordinates = [
    { x: 47, y: 30 },
    { x: 29, y: 59 },
    { x: 56, y: 35 },
];

const found = zippedCoordinates.find(
    ([a, b, c]) =>
        compareCoordinates(a, expectedCoordinates[0]) &&
        compareCoordinates(b, expectedCoordinates[1]) &&
        compareCoordinates(c, expectedCoordinates[2]),
);

console.log("Part 2: 2026 is at", found ? found[3].x + "," + found[3].y : "not found");
