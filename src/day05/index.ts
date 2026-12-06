import { readLines } from "../index.ts";
import { sum } from "../utils/maths.ts";
import { counter, findAllUniqueValues, findUniqueValuesFromButtonPresses, parseButtons } from "./day05.ts";

const lines = await readLines();

const buttons = parseButtons(lines[0]);
const radix = buttons.length;
const buttonPresses = counter(radix);

const uniqueResults = findUniqueValuesFromButtonPresses(buttons, buttonPresses, radix);
const uniqueResults2 = findAllUniqueValues(buttons, 0, 3);
const total = sum(uniqueResults);
const total2 = sum(uniqueResults2);

console.log("Part 1 Total:", total, total2);

// Part 2.

const seen = findAllUniqueValues(buttons, 0);

const totalPart2 = sum(seen);
console.log("Part 2 Total:", totalPart2);
