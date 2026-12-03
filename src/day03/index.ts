import { readLines } from "../index.ts";
import { countRotatedSquares, countSquares } from "./day03.ts";

const input = (await readLines()).map((line) => line.split(""));

console.log("Part 1: ", countSquares(input));

console.log("Part 2: ", countRotatedSquares(input));
