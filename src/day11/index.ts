import { readLines } from "../index.ts";
import { calculateLocationId, parseInput } from "./day11.ts";

const lines = await readLines();

const program = parseInput(lines);
console.log(calculateLocationId(program, 2026));

const sampleStarts = [
    412, 415, 416, 421, 422, 423, 424, 429, 430, 433, 438, 441, 442, 447, 448, 449, 450, 455, 456, 459, 460, 463, 464,
    469, 470, 471, 472, 477, 478, 481, 486, 489, 490, 495, 496, 497, 498, 503, 504, 507,
];

console.log(sampleStarts.map((start) => calculateLocationId(program, start)));
