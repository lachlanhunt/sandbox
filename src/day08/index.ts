import { readLines } from "../index.ts";
import { determineCharacterAtPosition, extendStringToLength, extractPassword, parseInput } from "./day08.ts";

const lines = await readLines();

const { seed, passwordStart, passwordLength } = parseInput(lines);

const extended = extendStringToLength(seed, passwordStart + passwordLength);
const password = extractPassword(extended, passwordStart, passwordLength);
console.log("Part 1 Password", password);

const passwordStartOffset = 100_000_000_000_000;

const passwordDirect = Array.from({ length: passwordLength }, (_, i) =>
    determineCharacterAtPosition(seed, passwordStartOffset + passwordStart + i),
).join("");
console.log("Part 2 Password with 100_000_000_000_000 offset", passwordDirect);
