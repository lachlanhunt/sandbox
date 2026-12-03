import { readLines } from "../index.ts";
import { calculatedSortedDistance, travel } from "./utils.ts";

const lines = await readLines();

const input = lines[0];

console.log(`Original Program Distance: ${travel(input)}`);

console.log(`Sorted Program Distance: ${calculatedSortedDistance(input)}`);
