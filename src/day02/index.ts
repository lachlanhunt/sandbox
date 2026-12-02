import { readLines } from "../index.ts";
import { sortProgram, travel } from "./utils.ts";

const lines = await readLines();

const input = lines[0];

console.log(`Original Program Distance: ${travel(input)}`);

console.log(`Sorted Program Distance: ${travel(sortProgram(input))}`);
