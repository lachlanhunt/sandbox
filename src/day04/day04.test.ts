import { describe, expect, it } from "vitest";
import { calculateLength, getColumns } from "./day04.ts";

const sample = `rgbrgbrgbr
?rv
o??v???y
??bg?v??
??b?????
???
r?o`.split("\n");

const sample2 = `rro???g?g?????r???????g???yy?v?o???vb?g???y??v?or????r?o????????r??v?r`;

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
        const columns = [...getColumns(sample[0], 3)];
        expect(columns).toEqual([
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

    it("should output the correct length of the instructions needed for the complete sample2", () => {
        const k = calculateLength(sample2);
        expect(k).toEqual(16);
    });
});
