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

export const findOccurrences = (regex: RegExp, lines: string[]) =>
    lines.flatMap((str, line) =>
        [...str.matchAll(regex)].map((match) => ({
            value: match[0],
            line,
            position: match.index,
            length: match[0].length,
        })),
    );
