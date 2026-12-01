export const countLines = (lines: string[]) => {
    const counts = new Map<string, number>();
    for (const line of lines) {
        counts.set(line, (counts.get(line) ?? 0) + 1);
    }
    return counts;
};

export const product = (numbers: number[]) => numbers.reduce((acc, val) => acc * val, 1);
