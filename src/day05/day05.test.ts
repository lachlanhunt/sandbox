import { describe, expect, it } from "vitest";
import { sum } from "../utils/maths.ts";
import {
    appendDigit,
    convertDigits,
    counter,
    divideBy,
    findAllUniqueValues,
    getUniqueValuesFromInitialValue,
    mapPressesToButtons,
    multiplyBy,
    parseButton,
    parseButtons,
    removeDigit,
    toOctal,
} from "./day05.ts";

const sample = "[9] [*9] [/2] [1->9] [oct] [bksp]";

describe("Day 05", () => {
    it("should append a digit correctly", () => {
        const append5 = appendDigit(5);
        expect(append5(12)).toBe(125);
    });

    it("should multiply by a factor correctly", () => {
        const multiplyBy3 = multiplyBy(3);
        expect(multiplyBy3(4)).toBe(12);
    });

    it("should divide by a divisor correctly", () => {
        const divideBy2 = divideBy(2);
        expect(divideBy2(9)).toBe(4);
    });

    it("should remove a digit correctly", () => {
        const removeLast = removeDigit();
        expect(removeLast(123)).toBe(12);
    });

    it("should convert digits correctly", () => {
        const convert2to5 = convertDigits(2, 5);
        expect(convert2to5(1232)).toBe(1535);
    });

    it("should convert to octal correctly", () => {
        const toOct = toOctal();
        expect(toOct(10)).toBe(12);
    });

    it("should parse a single button correctly", () => {
        // [9] [*9] [/2] [1->9] [oct] [bksp]
        const append9 = parseButton("[9]");
        expect(append9(12)).toBe(129);
        const multiplyBy9 = parseButton("[*9]");
        expect(multiplyBy9(4)).toBe(36);
        const divideBy2 = parseButton("[/2]");
        expect(divideBy2(9)).toBe(4);
        const convert1to9 = parseButton("[1->9]");
        expect(convert1to9(1231)).toBe(9239);
        const toOct = parseButton("[oct]");
        expect(toOct(10)).toBe(12);
        const removeLast = parseButton("[bksp]");
        expect(removeLast(123)).toBe(12);
    });

    it("should parse multiple buttons correctly", () => {
        const buttons = parseButtons(sample);
        expect(buttons[0](12)).toBe(129);
        expect(buttons[1](4)).toBe(36);
        expect(buttons[2](9)).toBe(4);
        expect(buttons[3](1231)).toBe(9239);
        expect(buttons[4](10)).toBe(12);
        expect(buttons[5](123)).toBe(12);
    });

    it("should generate a counter correctly", () => {
        const radix = 9;
        const buttonPresses = counter(radix);

        const numbers = [...buttonPresses];
        expect(numbers[0]).toBe("000");
        expect(numbers[728]).toBe("888");
        expect(numbers).toHaveLength(radix ** 3);
    });

    it("should map presses to buttons correctly", () => {
        const buttons = parseButtons(sample);
        const presses = "012345";
        const mapped = mapPressesToButtons(presses, buttons, 9);
        expect(mapped[0](12)).toBe(129); // Append digit
        expect(mapped[1](4)).toBe(36); // Multiply by
        expect(mapped[2](9)).toBe(4); // Divide by
        expect(mapped[3](1231)).toBe(9239); // Convert digits
        expect(mapped[4](10)).toBe(12); // To octal
        expect(mapped[5](123)).toBe(12); // Remove digit
    });

    it("should get unique values from initial value correctly", () => {
        const buttons = parseButtons(sample);
        const uniqueValues = getUniqueValuesFromInitialValue(0, buttons);
        expect(uniqueValues).toBeInstanceOf(Set);
        expect(uniqueValues).toContain(0);
        expect(uniqueValues).toContain(9);
        expect(uniqueValues).not.toContain(3);
    });

    it("should handle unique values with length limit correctly", () => {
        const buttons = parseButtons(sample);
        const uniqueValues = getUniqueValuesFromInitialValue(2221, buttons);
        expect(uniqueValues.size).toBeGreaterThan(0);
        for (const value of uniqueValues) {
            expect(value.toString().length).toBeLessThanOrEqual(4);
        }
    });

    //findAllUniqueValues
    it("should find all unique values correctly", () => {
        const buttons = parseButtons(sample);
        const uniqueValues = findAllUniqueValues(buttons, 0, 3);
        expect(uniqueValues).toBeInstanceOf(Set);
        expect(uniqueValues.size).toEqual(22);
    });

    it("should include results from fewer than 3 presses when no button keeps 0 as 0", () => {
        const buttons = parseButtons("[1] [2] [3]");
        const uniqueValues = findAllUniqueValues(buttons, 0, 3);
        expect(uniqueValues.size).toEqual(40);
        expect(uniqueValues).toContain(0);
        expect(uniqueValues).toContain(3);
        expect(uniqueValues).toContain(33);
        expect(uniqueValues).toContain(333);
        expect(sum(uniqueValues)).toEqual(6198);
    });
});
