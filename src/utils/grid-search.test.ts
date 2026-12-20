import { describe, expect, it } from "vitest";
import { createGetLockstepNeighbours, createGetNeighbours } from "./grid-search.ts";

const grid = ["#.#", "...", "#.S"];

describe("createGetNeighbours", () => {
    it("should return every open cell around a position, in up, right, down, left order", () => {
        const getNeighbours = createGetNeighbours(grid);
        expect(getNeighbours([1, 1])).toEqual([
            [0, 1],
            [1, 2],
            [2, 1],
            [1, 0],
        ]);
    });

    it("should leave out walls and cells off the grid", () => {
        const getNeighbours = createGetNeighbours(grid);
        expect(getNeighbours([0, 1])).toEqual([[1, 1]]);
    });

    it("should use the given test for which cells are open", () => {
        const getNeighbours = createGetNeighbours(grid, (cell) => cell === ".");
        expect(getNeighbours([1, 2])).toEqual([[1, 1]]);
    });
});

describe("createGetLockstepNeighbours", () => {
    it("should keep a blocked walker where it is", () => {
        const getNeighbours = createGetLockstepNeighbours(grid);
        expect(getNeighbours([[0, 1]])).toEqual([[[0, 1]], [[0, 1]], [[1, 1]], [[0, 1]]]);
    });
});
