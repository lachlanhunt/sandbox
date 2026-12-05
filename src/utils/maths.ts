export type Operator = (typeof operators)[number];
const operators = ["+", "*", "||"] as const;

export const getOperators = (count: number, index: number) => {
    const radix = operators.length; //?
    const baseN = index.toString(radix).padStart(count, "0");

    return baseN.split("").map((i) => operators[Number(i)]);
};

export const add = (a: number, b: number) => a + b;
export const subtract = (a: number, b: number) => a - b;
export const multiply = (a: number, b: number) => a * b;
export const divide = (a: number, b: number) => a / b;
export const concat = (a: number, b: number) => Number(`${a}${b}`);

export const countValues = (values: Iterable<string>) => {
    const counts = new Map<string, number>();
    for (const value of values) {
        counts.set(value, (counts.get(value) ?? 0) + 1);
    }
    return counts;
};

export const sum = (numbers: Iterable<number>) => Iterator.from(numbers).reduce((acc, val) => acc + val, 0);

export const product = (numbers: Iterable<number>) => Iterator.from(numbers).reduce((acc, val) => acc * val, 1);
