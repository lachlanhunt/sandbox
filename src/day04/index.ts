import { readLines } from "../index.ts";
import { sum } from "../utils/maths.ts";
import { calculateLength } from "./day04.ts";

const lines = await readLines();

console.log("Minimum Instructions:", sum(lines.map((line) => calculateLength(line))));

const completeBarcode = lines.join("");
console.log("Complete Barcode Instructions:", calculateLength(completeBarcode));
