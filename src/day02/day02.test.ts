import { describe, expect, it } from "vitest";
import { getWaypoints, sortProgram, travel } from "./utils.ts";

describe("Day 02", () => {
    it("should generate waypoints correctly", () => {
        const waypoints = getWaypoints();

        const sequence = [...waypoints.take(15)];
        expect(sequence).toEqual([..."roygbvroygbvroy"]);
    });

    it("should sort the program into the correct order", () => {
        expect(sortProgram("vrvbvg")).toBe("rvvvbg");
        expect(sortProgram("groovyyoyo")).toBe("rvgyyyoooo");
        expect(sortProgram("roygbvroygbvroygbv")).toBe("rrrvvvbbbgggyyyooo");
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
});
