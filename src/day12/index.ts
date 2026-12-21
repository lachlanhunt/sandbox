import { readLines } from "../index.ts";
import { buildLayers, parseRooms, shortestStepsFromEdgeToEdge } from "./day12.ts";

const lines = await readLines();

const roomT = buildLayers(parseRooms(lines), 9).get("T")!;

const steps = shortestStepsFromEdgeToEdge(roomT.layers[9].map, "l", "r");

console.log("Shortest steps from Left to Right:", steps);
