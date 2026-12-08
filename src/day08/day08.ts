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
