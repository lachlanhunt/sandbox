import { readLines } from "../index.ts";
import { calculateLocationId, countLocationIdsThatProduceSeed, parseInput } from "./day11.ts";

const lines = await readLines();

const program = parseInput(lines);
console.log("Part 1:", calculateLocationId(program, 2026));

console.log("Part 2:", countLocationIdsThatProduceSeed(program, 2026));
