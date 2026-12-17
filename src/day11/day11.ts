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
                } else {
                    // ...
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

export const calculateLocationId = (program: Program[], seed: number) => {
    return program.reduce((acc, { a, b, c, op }) => {
        if ((op === "<" && acc < c) || (op === ">" && acc > c)) {
            return a * acc + b;
        }
        return acc;
    }, seed);
};
