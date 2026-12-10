import { describe, expect, it } from "vitest";
import {
    analysePathSegments,
    convertLineToString,
    countLowerBits,
    countObstructions,
    directionTo,
    DOWN,
    evaluateCost,
    getCellCost,
    isDamaged,
    isObstruction,
    isOrthogonallyAdjacent,
    LEFT,
    OBSTRUCTION,
    oppositeDirection,
    parseLine,
    processEdges,
    processGrid,
    processQueue,
    type Queue,
    RIGHT,
    tracePath,
    UP,
    UP_DOWN,
    UP_LEFT,
    updateAllCells,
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

const sample1Part2Expected = `F-7#F7
L7|FJ|
FJLJFJ
L7F7L7
FJ|L7|
L-J#LJ`.split("\n");

const sample3Part2Expected = `F7F-7F7F-7
|||FJ||L7|
||||FJL-J|
|LJLJF---J
L--7#L---7
F--JF-7F7|
|F7#L7||||
|||F7|LJLJ
|||||L---7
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

    describe("Part 2", () => {
        it("should treat a cell with 2 allowed bits but fewer required bits as still damaged", () => {
            expect(isDamaged(0b1000_1010)).toBe(true);
            expect(isDamaged(OBSTRUCTION)).toBe(false);
        });

        it("should identify obstructions", () => {
            expect(isObstruction(OBSTRUCTION)).toBe(true);
            expect(isObstruction(UP_DOWN)).toBe(false);
            expect(isObstruction(0b0000_0000)).toBe(false);
        });

        it("should find the direction from one cell to an adjacent cell", () => {
            expect(directionTo(2, 2, 1, 2)).toBe(UP);
            expect(directionTo(2, 2, 3, 2)).toBe(DOWN);
            expect(directionTo(2, 2, 2, 1)).toBe(LEFT);
            expect(directionTo(2, 2, 2, 3)).toBe(RIGHT);
            expect(directionTo(2, 2, 3, 3)).toBe(0);
        });

        it("should find the opposite direction", () => {
            expect(oppositeDirection(UP)).toBe(DOWN);
            expect(oppositeDirection(DOWN)).toBe(UP);
            expect(oppositeDirection(LEFT)).toBe(RIGHT);
            expect(oppositeDirection(RIGHT)).toBe(LEFT);
        });

        it("should only treat orthogonal neighbours as adjacent", () => {
            expect(isOrthogonallyAdjacent([2, 2], [1, 2])).toBe(true);
            expect(isOrthogonallyAdjacent([2, 2], [2, 3])).toBe(true);
            expect(isOrthogonallyAdjacent([2, 2], [3, 3])).toBe(false);
            expect(isOrthogonallyAdjacent([2, 2], [3, 7])).toBe(false);
            expect(isOrthogonallyAdjacent([2, 2], [2, 2])).toBe(false);
        });

        it("should count obstructions", () => {
            expect(countObstructions(sample1.map(parseLine))).toBe(2);
            expect(countObstructions(sample2.map(parseLine))).toBe(1);
            expect(countObstructions(sample3.map(parseLine))).toBe(2);
        });

        it("should trace a path segment from one end to the other, counting both ends", () => {
            const grid = sample3.map(parseLine);
            const queue: Queue = [];
            updateAllCells(grid, queue);
            processQueue(grid, queue);

            // [2][0] and [2][1] are the two ends of the segment running up through the top-left corner.
            expect(tracePath(grid, 2, 0, UP)).toEqual([2, 1, 6]);
            expect(tracePath(grid, 2, 1, UP)).toEqual([2, 0, 6]);
        });

        it("should stop adjacent ends of the same segment from closing a loop early", () => {
            const grid = sample3.map(parseLine);
            const queue: Queue = [];
            updateAllCells(grid, queue);
            processQueue(grid, queue);

            analysePathSegments(grid, queue, countObstructions(grid));

            expect(grid[2][0] & RIGHT).toBe(0);
            expect(grid[2][1] & LEFT).toBe(0);
            expect(queue.length).toBeGreaterThan(0);
        });

        it("should not queue anything when there is nothing left to clear", () => {
            const grid = sample3.map(parseLine);
            processGrid(grid, { closeLoops: true });

            const queue: Queue = [];
            analysePathSegments(grid, queue, countObstructions(grid));
            expect(queue).toEqual([]);
        });

        it("should leave a board that is already a single loop unchanged", () => {
            const grid = sample2.map(parseLine);
            processGrid(grid, { closeLoops: true });

            expect(grid.map(convertLineToString)).toEqual(sample2);
            expect(evaluateCost(grid)).toBe(50_104);
        });

        it("should solve sample1 as a single closed loop", () => {
            const grid = sample1.map(parseLine);
            processGrid(grid, { closeLoops: true });

            expect(grid.map(convertLineToString)).toEqual(sample1Part2Expected);
            expect(evaluateCost(grid)).toBe(662_985);
        });

        it("should solve sample3 as a single closed loop", () => {
            const grid = sample3.map(parseLine);
            processGrid(grid, { closeLoops: true });

            expect(grid.map(convertLineToString)).toEqual(sample3Part2Expected);
            expect(evaluateCost(grid)).toBe(2_663_193);
        });

        it("should give the part 1 result when closing loops is off", () => {
            const grid = sample3.map(parseLine);
            processGrid(grid, { closeLoops: false });

            expect(grid.map(convertLineToString)).toEqual(sample3Expected);
            expect(evaluateCost(grid)).toBe(1_853_455);
        });
    });
});
