import { readLines } from "../index.ts";
import { extendStringToLength, extractPassword, parseInput } from "./day08.ts";

const lines = await readLines();

const { seed, passwordStart, passwordLength } = parseInput(lines);
const extended = extendStringToLength(seed, passwordStart + passwordLength);
const password = extractPassword(extended, passwordStart, passwordLength);
console.log(password);
