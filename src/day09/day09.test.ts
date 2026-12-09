import { describe, expect, it } from "vitest";
import {
    convertLineToString,
    countLowerBits,
    evaluateCost,
    getCellCost,
    isDamaged,
    parseLine,
    processEdges,
    processGrid,
    UP_LEFT,
} from "./day09.ts";

const sample1 = `...#..
......
F...F.
L..7..
......
...#..`.split("\n");

const sample1Expected = `F-7#F7
L.....
F..JF.
L..7..
F.....
L-J#LJ`.split("\n");

const sample2 = `F-7
|#|
L-J`.split("\n");

const sample3 = `..........
.|.F..|...
..|....-..
...L.F-..J
L...#...-.
.....-...|
..7#L..|..
|.........
..||..-.-.
..........`.split("\n");

const sample3Expected = `F7F-.....7
|||F..|L..
..||FJL-..
...LJF-..J
L..7#L..-7
F..JF-.F7|
|F7#L..|||
|||F...JLJ
||||..---7
LJLJL----J`.split("\n");

/*
L = 0b1100_1100
| = 0b1010_1010
J = 0b1001_1001
F = 0b0110_0110
- = 0b0101_0101
7 = 0b0011_0011
# = 0b1111_0000
. = 0b0000_1111
*/

describe("Day 09", () => {
    it("should run parseLine correctly", () => {
        const line = "L-J#|F.7";
        const result = parseLine(line);
        expect(result).toEqual(
            new Uint8Array([
                0b11001100, 0b01010101, 0b10011001, 0b11110000, 0b10101010, 0b01100110, 0b00001111, 0b00110011,
            ]),
        );
    });

    it("should process middle edges by masking left and right edges only", () => {
        const line = ".L-J#|F.7.";
        const result = parseLine(line);

        processEdges(result, "middle");
        expect(result).toEqual(
            new Uint8Array([
                0b0000_1110, 0b1100_1100, 0b0101_0101, 0b1001_1001, 0b1111_0000, 0b1010_1010, 0b0110_0110, 0b0000_1111,
                0b0011_0011, 0b0000_1011,
            ]),
        );
    });

    it("should process top edges by masking the top edge only", () => {
        const line = ".-#F7.";
        const result = parseLine(line);

        processEdges(result, "top");
        expect(result[0] & 0b1000).toBe(0);
        expect(result[result.length - 1] & 0b1000).toBe(0);
        expect(result).toEqual(
            new Uint8Array([0b0000_0110, 0b0101_0101, 0b1111_0000, 0b0110_0110, 0b0011_0011, 0b0000_0011]),
        );
    });

    it("should process bottom edges by masking the bottom edge only", () => {
        const line = ".-#LJ.";
        const result = parseLine(line);

        processEdges(result, "bottom");
        expect(result[result.length - 1] & 0b0100).toBe(0);
        expect(result).toEqual(
            new Uint8Array([0b0000_1100, 0b0101_0101, 0b1111_0000, 0b1100_1100, 0b1001_1001, 0b0000_1001]),
        );
    });

    it("should count lower bits correctly", () => {
        expect(countLowerBits(0b1000)).toBe(1);
        expect(countLowerBits(0b0110)).toBe(2);
        expect(countLowerBits(0b1011)).toBe(3);
        expect(countLowerBits(0b1111)).toBe(4);
    });

    it("should identify damaged cells correctly", () => {
        expect(isDamaged(0b0110_0110)).toBe(false);
        expect(isDamaged(0b1010_1010)).toBe(false);
        expect(isDamaged(0b0000_1111)).toBe(true);
        expect(isDamaged(0b0000_1000)).toBe(true);
    });

    it("should process sample1 correctly", () => {
        const grid = sample1.map(parseLine);
        processGrid(grid);

        console.log(grid);
        const gridStrings = grid.map(convertLineToString);

        expect(gridStrings).toEqual(sample1Expected);
    });

    it("should process sample2 and leave it unchanged", () => {
        const grid = sample2.map(parseLine);
        processGrid(grid);

        const gridStrings = grid.map(convertLineToString);
        expect(gridStrings).toEqual(sample2);
    });

    it("should process sample3 correctly", () => {
        const grid = sample3.map(parseLine);
        processGrid(grid);

        const gridStrings = grid.map(convertLineToString);
        expect(gridStrings).toEqual(sample3Expected);
    });

    //getCellCost
    it("should get cell cost correctly", () => {
        expect(getCellCost(UP_LEFT, 25, 2)).toBe(26338);
    });

    it("should evaluate cost correctly", () => {
        const grid = sample1.map(parseLine);
        processGrid(grid);
        const cost = evaluateCost(grid);
        expect(cost).toBe(290_521);
    });
});
