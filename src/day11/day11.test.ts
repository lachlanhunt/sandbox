import { describe, expect, it } from "vitest";
import {
    calculateLocationId,
    countLocationIdsThatProduceSeed,
    mergeContiguousRanges,
    parseInput,
    parseLine,
} from "./day11.ts";

const sample = `acc = acc + 48 if acc < 460
acc = 1538 - acc
acc = 2109 - acc if acc > 1055
acc = acc + 513
acc = acc + -8 if acc > 1554
acc = 3937 - acc
acc = 4773 - acc if acc > 2385
acc = acc + 1 if acc > 2380
acc = 4765 - acc if acc < 2382
acc = acc + -1 if acc < 2384
acc = 4769 - acc if acc < 2385
acc = acc + -359
`.split("\n");

describe("Day 11", () => {
    it("should parse the sample input lines", () => {
        expect(parseLine(sample[0])).toEqual({
            a: 1,
            b: 48,
            c: 460,
            op: "<",
        });

        expect(parseLine(sample[1])).toEqual({
            a: -1,
            b: 1538,
            c: -Infinity,
            op: ">",
        });

        expect(parseLine(sample[2])).toEqual({
            a: -1,
            b: 2109,
            c: 1055,
            op: ">",
        });
    });

    it("should calculate the location ID correctly", () => {
        const program = parseInput(sample);
        const result = calculateLocationId(program, 2026);
        expect(result).toBe(3545);
    });

    it("should count location IDs that produce the seed correctly", () => {
        const program = parseInput(sample);
        const result = countLocationIdsThatProduceSeed(program, 2026);
        expect(result).toBe(40);
    });

    // merge overlapping ranges test
    it("should merge overlapping ranges correctly", () => {
        const ranges = [
            [1, 5],
            [3, 7],
            [8, 10],
            [9, 12],

            [14, 17],
            [16, 20],
            [18, 19],
        ] as [number, number][];
        const merged = mergeContiguousRanges(ranges);
        expect(merged).toEqual([
            [1, 12],
            [14, 20],
        ]);
    });
});
