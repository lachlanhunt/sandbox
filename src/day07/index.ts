import { readLines } from "../index.ts";
import { parseEquations, solveEquations } from "./day07.ts";

const lines = await readLines();

const reference = parseEquations(lines);
const solutions = solveEquations(reference);

const coordsShovel = solutions.get("SHOVEL");
console.log("SHOVEL's multipliers:", coordsShovel?.multipliers);
console.log(`The SHOVEL is at ${coordsShovel?.constantX},${coordsShovel?.constantY}\n`);

const coordsX = solutions.get("X");
console.log("X's multipliers:", coordsX?.multipliers);
console.log(`X is at ${coordsX?.constantX},${coordsX?.constantY}`);
