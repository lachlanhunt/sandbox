import { readLines } from "../index.ts";
import { product, sum } from "../utils/maths.ts";
import {
    createEstimate,
    createToKey,
    findRobots,
    findShelters,
    mapRegions,
    moveRobotsToShelters,
    parseGrids,
} from "./day10.ts";

const lines = await readLines();

const grids = parseGrids(lines);

const stepsPart1 = grids.map((grid) => {
    const robots = findRobots(grid);
    const shelters = findShelters(grid);
    const steps = robots.map((robot, i) => moveRobotsToShelters(grid, [robot], [shelters[i]]));
    return steps;
});

const sumsPart1 = stepsPart1.map(sum);
const resultPart1 = product(sumsPart1);
console.log("Part 1, sums:", sumsPart1);
console.log("Part 1, product of sums:", resultPart1);

// Part 2

const stepsPart2 = grids.map((grid, index) => {
    const robots = findRobots(grid);
    const shelters = findShelters(grid);
    const regionMap = mapRegions(grid, shelters);
    const estimate = createEstimate(grid, regionMap);
    const toKey = createToKey(grid, regionMap);
    const steps = moveRobotsToShelters(grid, robots, shelters, toKey, estimate);
    console.log(`Grid ${index} steps:`, steps);
    return steps;
});
const resultPart2 = product(stepsPart2);
console.log("Part 2, product of steps:", resultPart2);

// const robots0 = findRobots(grids[0]);
// const shelters0 = findShelters(grids[0]);
// const regionMap0 = mapRobotRegions(grids[0], robots0);
// const toKey0 = createToKey(grids[0], regionMap0);
// const steps0 = moveRobotsToShelters(grids[0], robots0, shelters0, toKey0);
// console.log("Grid 0 steps:", steps0);

// const robots4 = findRobots(grids[4]);
// const shelters4 = findShelters(grids[4]);
// const regionMap4 = mapRobotRegions(grids[4], robots4);
// const toKey4 = createToKey(grids[4], regionMap4);
// const steps4 = moveRobotsToShelters(grids[4], robots4, shelters4, toKey4);
// console.log("Grid 4 steps:", steps4);

// const robots3 = findRobots(grids[3]);
// const shelters3 = findShelters(grids[3]);
// const regionMap3 = mapRobotRegions(grids[3], robots3);
// const toKey3 = createToKey(grids[3], regionMap3);
// const steps3 = moveRobotsToShelters(grids[3], robots3, shelters3, toKey3);
// console.log("Grid 3 steps:", steps3);

// const robots2 = findRobots(grids[2]);
// const shelters2 = findShelters(grids[2]);
// const regionMap2 = mapRobotRegions(grids[2], robots2);
// const toKey2 = createToKey(grids[2], regionMap2);
// const steps2 = moveRobotsToShelters(grids[2], robots2, shelters2, toKey2);
// console.log("Grid 2 steps:", steps2);

// const robots1 = findRobots(grids[1]);
// const shelters1 = findShelters(grids[1]);
// const regionMap1 = mapRegions(grids[1], shelters1);
// const estimate1 = createEstimate(grids[1], regionMap1);
// const toKey1 = createToKey(grids[1], regionMap1);
// const steps1 = moveRobotsToShelters(grids[1], robots1, shelters1, toKey1, estimate1);
// console.log("Grid 1 steps:", steps1);

// const steps2 = grids.map((grid) => {
//     const robots = findRobots(grid);
//     const steps = moveRobotsToShelters(grid, robots);
//     return steps;
// });

// const result2 = product(steps2);
// console.log("Part 2, steps:", steps2);
// console.log("Part 2, product of sums:", result2);
