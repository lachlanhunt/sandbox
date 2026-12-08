import { describe, expect, it } from "vitest";
import {
    calculateStepNumber,
    calculateStepNumberDirect,
    determineCharacterAtPosition,
    extendString,
    extendStringToLength,
    extractPassword,
    parseInput,
} from "./day08.ts";

const sample = `Seed: abcde
Password start: 60
Password length: 8`.split("\n");

describe("Day 08", () => {
    it("should extend the string correctly", () => {
        expect(extendString("abcde", 1)).toBe("abcdea");
    });

    it("should extend the string to the correct length", () => {
        expect(extendStringToLength("abcde", 68)).toBe(
            "abcdeacbedccaedebcaecdebcaaccdebcdeaccdebbedeaccdeacbedeaccdceacbedeacc",
        );
    });

    //parseInput
    it("should parse the input correctly", () => {
        expect(parseInput(sample)).toEqual({
            seed: "abcde",
            passwordStart: 60,
            passwordLength: 8,
        });
    });

    it("should extract the password correctly from the extended string", () => {
        const password = extractPassword(
            "abcdeacbedccaedebcaecdebcaaccdebcdeaccdebbedeaccdeacbedeaccdceacbedeacc",
            60,
            8,
        );
        expect(password).toBe("dceacbed");
    });

    it("should generate the password from sample input correctly", () => {
        const { seed, passwordStart, passwordLength } = parseInput(sample);
        const extended = extendStringToLength(seed, passwordStart + passwordLength);

        const password = extractPassword(extended, passwordStart, passwordLength);
        expect(password).toBe("dceacbed");
    });

    //calculateStepNumber
    it("should calculate the step number correctly", () => {
        expect(calculateStepNumber(59, 5)).toBe(10);
        expect(calculateStepNumber(100_000_000_000_059, 5)).toBe(14142136);
    });

    // calculateStepNumberDirect
    it("should calculate the step number directly correctly", () => {
        expect(calculateStepNumberDirect(5, 5)).toBe(1);
        expect(calculateStepNumberDirect(59, 5)).toBe(10);
        expect(calculateStepNumberDirect(100_000_000_000_059, 5)).toBe(14142136);
    });

    it("should determine the character at a given position correctly", () => {
        const seed = "abcde";
        expect(determineCharacterAtPosition(seed, 6)).toBe("a");
        expect(determineCharacterAtPosition(seed, 60)).toBe("d");
        expect(determineCharacterAtPosition(seed, 67)).toBe("d");
    });
});
