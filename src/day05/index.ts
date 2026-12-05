import { readLines } from "../index.ts";
import { sum } from "../utils/maths.ts";
import { counter, mapPressesToButtons, parseButtons } from "./day05.ts";

const lines = await readLines();
const buttons = parseButtons(lines[0]);

const radix = buttons.length;

const buttonPresses = counter(radix);

const results = buttonPresses.map((press) => {
    const buttonMap = mapPressesToButtons(press, buttons, radix);

    let value = 0;
    for (const button of buttonMap) {
        value = button(value);
    }
    return value;
});

const uniqueResults = new Set([...results]);
const total = sum([...uniqueResults]);

console.log("Part 1 Total:", total);
