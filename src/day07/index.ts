import { readLines } from "../index.ts";
import { getCoordinates, parseInput } from "./day07.ts";

const lines = await readLines();

const reference = parseInput(lines);
const coords = getCoordinates("SHOVEL", reference);
console.log(`The SHOVEL is at ${coords?.x},${coords?.y}`);
