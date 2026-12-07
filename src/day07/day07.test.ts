import { describe, expect, it } from "vitest";
import { getCoordinates, parseInput, parseLine } from "./day07.ts";

const sample = `A is at 10606,13707
B is +17,-161 from A
C is -91,+60 from D
E is at 10379,13888
G is +0,-0 from H
SHOVEL is between F and C
F is at 9960,13817
D is between E and B`.split("\n");

describe("Day 07", () => {
    it("should parse a line correctly", () => {
        const line = "X is at 123,456";
        const result = parseLine(line);
        expect(result).toEqual([
            "X",
            {
                x: 123,
                y: 456,
                mode: "at",
            },
        ]);
    });

    it("should parse a line with 'from' correctly", () => {
        const line = "Y is -2,+8 from X";
        const result = parseLine(line);
        expect(result).toEqual([
            "Y",
            {
                offsetX: -2,
                offsetY: 8,
                mode: "from",
                from: "X",
            },
        ]);
    });

    it("should parse a line with 'between' correctly", () => {
        const line = "Z is between X and Y";
        const result = parseLine(line);
        expect(result).toEqual([
            "Z",
            {
                mode: "between",
                between: ["X", "Y"],
            },
        ]);
    });

    it("should parse a line with 'from' and zero coordinates correctly", () => {
        const line = "G is +0,-0 from H";
        const result = parseLine(line);
        expect(result).toEqual([
            "G",
            {
                offsetX: 0,
                offsetY: -0,
                mode: "from",
                from: "H",
            },
        ]);
    });

    it("should parse the sample input correctly", () => {
        const result = parseInput(sample);
        expect(Array.from(result.entries())).toEqual([
            [
                "A",
                {
                    x: 10606,
                    y: 13707,
                    mode: "at",
                },
            ],
            ["B", { offsetX: 17, offsetY: -161, mode: "from", from: "A" }],
            ["C", { offsetX: -91, offsetY: 60, mode: "from", from: "D" }],
            [
                "E",
                {
                    x: 10379,
                    y: 13888,
                    mode: "at",
                },
            ],
            ["G", { offsetX: 0, offsetY: -0, mode: "from", from: "H" }],
            ["SHOVEL", { mode: "between", between: ["F", "C"] }],
            ["F", { x: 9960, y: 13817, mode: "at" }],
            ["D", { mode: "between", between: ["E", "B"] }],
        ]);
    });

    it("should get the coordinates of the SHOVEL", () => {
        const reference = parseInput(sample);
        const coords = getCoordinates("SHOVEL", reference);
        expect(coords).toEqual({ x: 10185, y: 13797 });
    });
});
