import { readLines } from "../index.ts";
import { countLines, product } from "./utils.ts";

const lines = await readLines();

const counts = countLines(lines);

for (const [id, count] of counts) {
    console.log(`${id}: ${count}`);
}

const sorted = Array.from(counts)

    .sort((a, b) => b[1] - a[1]);

const sortedIds = sorted.map(([id]) => Number(id));

const top3 = sortedIds.slice(0, 3);
const bottom3 = sortedIds.slice(-3);

console.log(sorted, top3, bottom3);

const topProduct = product(top3);
const bottomProduct = product(bottom3);

console.log(topProduct, bottomProduct);
