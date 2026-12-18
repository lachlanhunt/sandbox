import type { Grid, GridLine } from "./grid.ts";

export type Rules = Map<number, Set<number>>;

export type Calibration = {
    result: number;
    operands: number[];
};

export function getLevels(line: string) {
    return line.split(" ").map(Number);
}

export function* getLevelsFromLines(lines: string[]) {
    for (const line of lines) {
        yield getLevels(line);
    }
}

export const processPages = (input: string[]) => {
    return input.map((line) => line.split(",").map(Number));
};

export const processLine = (line: string): Calibration => {
    const [result, operands] = line.split(": ");

    return {
        result: Number(result),
        operands: operands.split(" ").map(Number),
    };
};

export const processRules = (input: string[]) => {
    const values = input.map((line) => line.split("|").map(Number));
    const groups = Object.groupBy(values, ([n]) => n) as Record<number, number[][]>;

    const entries = Object.entries(groups);

    const result = entries.map<[number, Set<number>]>(([key, value]) => [
        Number(key),
        new Set(value.flatMap<number>(([, page]) => page)),
    ]);

    return new Map(result);
};

// Parses the input lines into chunks separated by empty lines
export const parseChunks = function* (lines: string[]) {
    let currentChunk: string[] = [];

    for (const line of lines) {
        if (line.trim() === "") {
            if (currentChunk.length > 0) {
                yield currentChunk;
                currentChunk = [];
            }
        } else {
            currentChunk.push(line);
        }
    }
    if (currentChunk.length > 0) {
        yield currentChunk;
    }
};

export const findOccurrencesInLine = <T>(line: GridLine<T>, matcher: (value: T) => boolean) => {
    const results = [];
    for (let i = 0; i < line.length; i++) {
        if (matcher(line[i])) {
            results.push({
                value: line[i],
                col: i,
            });
        }
    }
    return results;
};

export const findOccurrencesInGrid = <T>(lines: Grid<T>, matcher: (value: T) => boolean) =>
    Array.from(lines).flatMap((line: ArrayLike<T>, i) => {
        return findOccurrencesInLine(line, matcher).map(({ value, col }) => ({
            value,
            col,
            row: i,
        }));
    });
