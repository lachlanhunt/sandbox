import { describe, expect, it } from "vitest";
import { calculateLength, getColumns } from "./day04.ts";

const sample = `rgbrgbrgbr
?rv
o??v???y
??bg?v??
??b?????
???
r?o`.split("\n");

const instructions = `rgb
vr
ovyvo
bvbg
b
r
roo`
    .split("\n")
    .map((line) => line.length);

describe("Day 04", () => {
    it("should get the columns", () => {
        expect(getColumns(sample[0], 3)).toEqual([
            ["r", "r", "r", "r"],
            ["g", "g", "g", "?"],
            ["b", "b", "b", "?"],
        ]);
    });

    it("should output the correct length of the instructions needed for each sample", () => {
        for (let i = 0; i < sample.length; i++) {
            const k = calculateLength(sample[i]);
            expect(k).toBe(instructions[i]);
        }
    });
});
