export const extendString = (seed: string, n: number) => {
    const s = seed.substring(n - 1, n + n - 1);
    const reverse = s.split("").reverse().join("");
    return seed + reverse;
};

export const extendStringToLength = (seed: string, length: number) => {
    let step = 1;
    let result = seed;

    while (result.length < length) {
        result = extendString(result, step);
        step++;
    }

    return result;
};

export const extractPassword = (extended: string, passwordStart: number, passwordLength: number) => {
    return extended.substring(passwordStart - 1, passwordStart + passwordLength - 1);
};

/*
Seed: abcde
Password start: 60
Password length: 8
*/
export const parseInput = (input: string[]) => {
    const seed = input[0].split(": ")[1];
    const passwordStart = parseInt(input[1].split(": ")[1], 10);
    const passwordLength = parseInt(input[2].split(": ")[1], 10);

    return { seed, passwordStart, passwordLength };
};

// Loop Method for calculating the step number based on the position and seed length
export const triangleNumber = (step: number) => (step * (step + 1)) / 2;
export const calculateStepNumber = (position: number, seedLength: number) => {
    let step = 1;

    while (seedLength + triangleNumber(step) <= position) {
        step++;
    }
    return step;
};

/**
 *
 * @param position - 1-based indexing position of the character in the extended string.
 * @param seedLength - the length of the original seed string.
 * @returns - the step number containing the given position.
 *
 * Step n's chunk starts after the characters added by steps 1 to n - 1,
 * so we want the largest n where n(n - 1) / 2 <= sum, with sum = position - seedLength.
 * Rearranging n(n - 1) / 2 = sum
 * n^2 - n - 2 * sum = 0
 * That's an^2 + bn + c = 0 with a = 1, b = -1, c = -2 * sum
 * Quadratic formula: n = (-b + sqrt(b^2 - 4ac)) / 2a
 * -b = 1, and b^2 - 4ac = 1 + 8 * sum, so n = (1 + sqrt(1 + 8 * sum)) / 2
 * We can use this formula to directly calculate the step number without looping
 */
export const calculateStepNumberDirect = (position: number, seedLength: number) => {
    const sum = position - seedLength;
    return Math.floor((1 + Math.sqrt(1 + 8 * sum)) / 2);
};

export const determineCharacterAtPosition = (seed: string, ordinalPosition: number): string => {
    const seedLength = seed.length;
    let position = ordinalPosition - 1; // The puzzle users 1-based indexing, so adjust to 0 based indexing.
    while (position >= seedLength) {
        // Find the step n whose chunk contains the position
        const n = calculateStepNumberDirect(position, seedLength);
        const start = seedLength + (n * (n - 1)) / 2;
        const j = position - start;
        position = 2 * n - 2 - j;
    }
    return seed[position];
};
