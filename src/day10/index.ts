import { readLines } from "../index.ts";
import { product, sum } from "../utils/maths.ts";
import { findRobots, moveRobotsToShelters, parseGrids } from "./day10.ts";

const lines = await readLines();

const grids = parseGrids(lines);

const stepsPart1 = grids.map((grid) => {
    const robots = findRobots(grid);
    const steps = robots.map((robot) => moveRobotsToShelters(grid, [robot]));
    return steps;
});

const sumsPart1 = stepsPart1.map(sum);
const resultPart1 = product(sumsPart1);
console.log("Part 1, sums:", sumsPart1);
console.log("Part 1, product of sums:", resultPart1);
