import { describe, expect, it } from "vitest";
import { calculatedSortedDistance, sortProgram, travel } from "./utils.ts";

describe("Day 02", () => {
    it("should sort the program into the correct order", () => {
        expect([...sortProgram("vrvbvg")].join("")).toBe("rvvvbg");
        expect([...sortProgram("groovyyoyo")].join("")).toBe("rvgyyyoooo");
        expect([...sortProgram("roygbvroygbvroygbv")].join("")).toBe("rrrvvvbbbgggyyyooo");
    });

    it("should correctly calculate the distance for programs", () => {
        expect(travel("obbvb")).toBe(16);
        expect(travel("roygbv")).toBe(11);
        expect(travel("vbgyor")).toBe(30);
        expect(travel("vvvvvv")).toBe(35);
    });

    it("should correctly calculate the distance for sorted programs", () => {
        expect(travel(sortProgram("rybryb"))).toBe(32);
        expect(travel(sortProgram("vrvbvg"))).toBe(33);
        expect(travel(sortProgram("groovyyoyo"))).toBe(55);
        expect(travel(sortProgram("roygbvroygbvroygbv"))).toBe(103);
    });

    it("should calculate the sorted distance correctly", () => {
        expect(calculatedSortedDistance("rybryb")).toBe(32);
        expect(calculatedSortedDistance("vrvbvg")).toBe(33);
        expect(calculatedSortedDistance("groovyyoyo")).toBe(55);
        expect(calculatedSortedDistance("roygbvroygbvroygbv")).toBe(103);
    });
});
