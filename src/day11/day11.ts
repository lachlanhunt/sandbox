import { sum } from "../utils/maths.ts";

export type Program = {
    a: number;
    b: number;
    c: number;
    op: "<" | ">";
};

export const parseLine = (line: string): Program => {
    const tokens = line.split(" ").slice(2); // Skip the first two tokens `acc =`

    let a = 1;
    let b = 0;
    let c = -Infinity;
    let op: "<" | ">" = ">";
    let mode: "equation" | "condition" = "equation";
    let sign = 1;
    for (const token of tokens) {
        switch (token) {
            case "acc": {
                if (mode === "equation") {
                    a = sign;
                }
                break;
            }
            case "if": {
                mode = "condition";
                break;
            }
            case "+": {
                if (mode === "equation") {
                    sign = 1;
                }
                break;
            }
            case "-": {
                if (mode === "equation") {
                    sign = -1;
                }
                break;
            }
            case "<": {
                if (mode === "condition") {
                    op = "<";
                }
                break;
            }
            case ">": {
                if (mode === "condition") {
                    op = ">";
                }
                break;
            }
            default: {
                if (mode === "equation") {
                    b = Number(token) * sign;
                } else {
                    c = Number(token);
                }

                break;
            }
        }
    }
    return { a, b, c, op };
};

export const parseInput = (lines: string[]) => {
    return lines.map(parseLine);
};

export const shouldFire = (input: number, { c, op }: Pick<Program, "c" | "op">) => {
    return (op === "<" && input < c) || (op === ">" && input > c);
};

export const processLine = (input: number, { a, b, c, op }: Program) => {
    if (shouldFire(input, { c, op })) {
        return a * input + b;
    }
    return input;
};

export const calculateLocationId = (program: Program[], seed: number) => {
    return program.reduce((acc, element) => processLine(acc, element), seed);
};

export type NumberRange = [low: number, high: number]; // where low <= high

export const isNumberRange = (value: NumberRange | null): value is NumberRange => {
    return value !== null;
};

export const findOverlappingRanges = ([low1, high1]: NumberRange, [low2, high2]: NumberRange): NumberRange | null => {
    const low = Math.max(low1, low2);
    const high = Math.min(high1, high2);
    return low <= high ? [low, high] : null;
};

// Overlapping and Consecutive Ranges Merge
export const mergeContiguousRanges = (ranges: NumberRange[]): NumberRange[] => {
    if (ranges.length === 0) return [];
    ranges = ranges.toSorted(([low1], [low2]) => low1 - low2);
    const merged: NumberRange[] = [[...ranges[0]]];
    for (const [low, high] of ranges.slice(1)) {
        const last = merged.at(-1)!;
        if (last[1] + 1 >= low) {
            last[1] = Math.max(last[1], high);
        } else {
            merged.push([low, high]);
        }
    }
    return merged;
};

export const countLocationIdsThatProduceSeed = (program: Program[], seed: number) => {
    const reversedProgram = program.toReversed();
    const inputs = reversedProgram.reduce(
        (acc, program) => {
            const { a, b, c, op } = program;

            const candidates = acc.flatMap(([low, high]) => {
                const x = a * (low - b);
                const y = a * (high - b);

                if (op === ">") {
                    // False for all values less than or equal to c
                    const falseOverlap = findOverlappingRanges([-Infinity, c], [low, high]);

                    // True for all values from (c + 1) to infinity
                    const trueOverlap = findOverlappingRanges([c + 1, Infinity], a === 1 ? [x, y] : [y, x]);

                    return [falseOverlap, trueOverlap].filter(isNumberRange);
                } else {
                    // False for all values greater than or equal to c
                    const falseOverlap = findOverlappingRanges([c, Infinity], [low, high]);

                    // True for all values up to (c - 1)
                    const trueOverlap = findOverlappingRanges([-Infinity, c - 1], a === 1 ? [x, y] : [y, x]);

                    return [falseOverlap, trueOverlap].filter(isNumberRange);
                }
            });
            return mergeContiguousRanges(candidates);
        },
        [[seed, seed] as NumberRange],
    );
    return sum(inputs.map(([low, high]) => high - low + 1));
};
