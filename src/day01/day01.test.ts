import { describe, expect, test } from "vitest";
import { countLines, product } from "./utils.ts";

const sample = [
    "57",
    "57",
    "55",
    "57",
    "76",
    "78",
    "57",
    "45",
    "43",
    "78",
    "43",
    "76",
    "43",
    "78",
    "57",
    "45",
    "57",
    "76",
    "43",
    "43",
    "76",
];

describe("day01", () => {
    test("should count lines correctly", () => {
        const counts = countLines(sample);

        expect(counts).toBeInstanceOf(Map);
        expect(counts.get("57")).toBe(6);
        expect(counts.get("55")).toBe(1);
        expect(counts.get("76")).toBe(4);
        expect(counts.get("78")).toBe(3);
        expect(counts.get("45")).toBe(2);
        expect(counts.get("43")).toBe(5);
    });

    test("should return the product of numbers in an array", () => {
        expect(product([2, 3, 4])).toBe(24);
        expect(product([1, 5, 7])).toBe(35);
        expect(product([10, 0, 5])).toBe(0);
    });
});
