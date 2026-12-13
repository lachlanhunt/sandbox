import { describe, expect, it } from "vitest";
import {
    createGetNeighbours,
    createVisit,
    findRobots,
    findShelters,
    moveRobotsToShelters,
    parseGrids,
    toKeyString,
} from "./day10.ts";

const sample = `###################
#@#...#@....#@....#
#.#.#.#.###.#.#####
#...#.#.#.#.#.#...#
#.#####.#.#.#.#.#.#
#....S#...#S#...#S#
###################

#########################
#@..#.#@....#@..#.#@....#
#.###.#.#####.#.#.#####.#
#.....#.#...#.#.#.#.#...#
#####.#.#.###.###.#.#.###
#....S#....S#....S#....S#
#########################

#########################
#@..#...#@....#.#@......#
#.#.#.#.#.#####.#.#.#####
#.#...#.#.#.....#.#.....#
#.#######.#.###.#.#####.#
#...#...#.#...#.#.#...#.#
#.#.#.###.###.#.#.###.#.#
#.#....S#.....#S#...#..S#
#########################`.split("\n");

const grids = parseGrids(sample);

describe("Day 10", () => {
    it("should parse grids", () => {
        expect(grids).toHaveLength(3);
    });

    it("should find robots", () => {
        const robots = findRobots(grids[0]);
        expect(robots).toEqual([
            [1, 1],
            [1, 7],
            [1, 13],
        ]);
    });

    it("should find shelters", () => {
        const shelters = findShelters(grids[0]);
        expect(shelters).toEqual([
            [5, 5],
            [5, 11],
            [5, 17],
        ]);
    });

    it("should get valid neighbours for a given position", () => {
        const getNeighbours = createGetNeighbours(grids[0]);
        const neighbours = getNeighbours([[3, 1]]);
        expect(neighbours).toEqual([
            [[2, 1]], // Up
            [[3, 2]], // Right
            [[4, 1]], // Down
            [[3, 1]], // Left
        ]);
    });

    it("should get valid neighbours for multiple robots", () => {
        const getNeighbours = createGetNeighbours(grids[0]);
        const neighbours = getNeighbours([
            [3, 1],
            [3, 7],
        ]);
        expect(neighbours).toEqual([
            [
                [2, 1],
                [2, 7],
            ], // Up
            [
                [3, 2],
                [3, 7],
            ], // Right
            [
                [4, 1],
                [4, 7],
            ], // Down
            [
                [3, 1],
                [3, 7],
            ], // Left
        ]);
    });

    it("should convert positions to key", () => {
        const key = toKeyString([
            [3, 1],
            [3, 7],
        ]);
        expect(key).toBe("3,1|3,7");
    });

    it("should check if all robots are at shelters", () => {
        const shelters = findShelters(grids[0]);
        const visit = createVisit(shelters);
        const robots = findRobots(grids[0]);
        expect(visit(robots)).toBe(false);
        expect(visit(shelters)).toBe(true);
    });

    it("should move robots to shelters for grid 0", () => {
        const grid = grids[0];
        const robots = findRobots(grid);
        const steps = robots.map((robot) => moveRobotsToShelters(grid, [robot]));
        expect(steps).toEqual([8, 8, 12]);
    });

    it("should move robots to shelters for grid 1", () => {
        const grid = grids[1];
        const robots = findRobots(grid);
        const steps = robots.map((robot) => moveRobotsToShelters(grid, [robot]));
        expect(steps).toEqual([8, 8, 8, 12]);
    });

    it("should move robots to shelters for grid 2", () => {
        const grid = grids[2];
        const robots = findRobots(grid);
        const steps = robots.map((robot) => moveRobotsToShelters(grid, [robot]));
        expect(steps).toEqual([12, 24, 12]);
    });
});
