import { describe, expect, it } from "vitest";
import {
    checkSquare,
    countRotatedSquares,
    getCornersWithOffsets,
    getRotatedSquareCoords,
    getSquareCoords,
    isTreeSquare,
} from "./day03.ts";

const sample = `#...#
.....
.....
.....
#...#
`
    .split("\n")
    .map((line) => line.split(""));

// const sample2 = `#...#
// .....
// ..#.#
// .....
// #.#.#`
//     .split("\n")
//     .map((line) => line.split(""));

// const sample3 = `
// .#...
// ....#
// .....
// #....
// ...#.
// `
//     .split("\n")
//     .map((line) => line.split(""));

const sample4 = `#######
#######
#######
#######
#######
#######
#######`
    .split("\n")
    .map((line) => line.split(""));

describe("Day 03", () => {
    it("should verify a tree square correctly", () => {
        expect(isTreeSquare(["#", "#", "#", "#"])).toBe(true);
        expect(isTreeSquare(["#", "#", "#", "."])).toBe(false);
    });

    // getCornersWithOffsets
    it("should getCornersWithOffsets correctly", () => {
        // Square 1
        expect(getCornersWithOffsets({ row: 0, col: 1, offsetA: 3, offsetB: 1 })).toEqual([
            [0, 1],
            [1, 4],
            [4, 3],
            [3, 0],
        ]);

        // Square 2
        expect(getCornersWithOffsets({ row: 1, col: 2, offsetA: 4, offsetB: 2 })).toEqual([
            [1, 2],
            [3, 6],
            [7, 4],
            [5, 0],
        ]);

        /*
Square 2 looks like this:
  0123456
0 .......
1 ..#....
2 .......
3 ......#
4 .......
5 #......
6 .......
7 ....#..
*/
    });

    // getSquareCoords
    it("should getSquareCoords correctly", () => {
        expect(getSquareCoords({ row: 0, col: 0, size: 5 })).toEqual([
            [0, 0],
            [0, 4],
            [4, 4],
            [4, 0],
        ]);
    });

    it("should check squares correctly", () => {
        expect(checkSquare({ grid: sample, row: 0, col: 0, size: 5 })).toBe(true);
        expect(checkSquare({ grid: sample, row: 0, col: 0, size: 2 })).toBe(false);
    });

    // getRotatedSquareCoords
    it("should getRotatedSquareCoords without allowing rotations from the origin (0,0)", () => {
        // Example usage of getRotatedSquareCoords
        const coords = Array.from(getRotatedSquareCoords(sample4, 0, 0));

        expect(coords).toEqual([
            [
                [0, 0],
                [0, 1],
                [1, 1],
                [1, 0],
            ],
            [
                [0, 0],
                [0, 2],
                [2, 2],
                [2, 0],
            ],
            [
                [0, 0],
                [0, 3],
                [3, 3],
                [3, 0],
            ],
            [
                [0, 0],
                [0, 4],
                [4, 4],
                [4, 0],
            ],
            [
                [0, 0],
                [0, 5],
                [5, 5],
                [5, 0],
            ],
            [
                [0, 0],
                [0, 6],
                [6, 6],
                [6, 0],
            ],
        ]);
    });

    it("should getRotatedSquareCoords allowing limited rotations from (1,1)", () => {
        // Example usage of getRotatedSquareCoords
        const coords = Array.from(getRotatedSquareCoords(sample4, 1, 1));
        expect(coords).toHaveLength(9);
    });

    // countRotatedSquares
    it("should count rotated squares correctly", () => {
        const count = countRotatedSquares(sample4);
        expect(count).toEqual(196);
    });
});
