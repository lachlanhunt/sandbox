import { readLines } from "../index.ts";
import { evaluateCost, parseLine, processGrid } from "./day09.ts";

const lines = await readLines();

const grid = lines.map(parseLine);
processGrid(grid);
const cost = evaluateCost(grid);

console.log("Part 1: cost is", cost);
