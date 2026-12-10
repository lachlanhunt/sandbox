import { readLines } from "../index.ts";
import { convertLineToDrawing, evaluateCost, parseLine, processGrid } from "./day09.ts";

const lines = await readLines();

const grid = lines.map(parseLine);
processGrid(grid);

const cost1 = evaluateCost(grid);
console.log("Part 1: cost is", cost1);

processGrid(grid, { closeLoops: true });
const cost2 = evaluateCost(grid);
console.log("Part 2: cost is", cost2);

console.log(grid.map((line) => convertLineToDrawing(line, "rounded")).join("\n"));
