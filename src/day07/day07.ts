import type { Coordinates } from "../utils/coordinates.ts";
import type { Node } from "../utils/graph.ts";

// ---- Section 1: Original Solution for Part 1 ---- //
export type Descriptor =
    | {
          mode: "at";
          x: number;
          y: number;
      }
    | {
          mode: "from";
          offsetX: number;
          offsetY: number;
          from: Node;
      }
    | {
          mode: "between";
          between: Node[];
      }
    | {
          mode: "reflected";
          reflectedFrom: Node;
          reflectedThrough: Node;
      };

/**
 * Parses a line describing coordinates and relationships between locations.
 *
 * `line X is at 123,456` means that location X is at coordinates 123,456.
 * `Y is -2,+8 from X` means that location Y's coordinates can be found by starting
 *     at location X and then going -2,+8 from there. (So, if X were at 123,456,
 *     then Y would be at 121,464.)
 * `Z is between X and Y` means that location Z is exactly halfway between locations X and Y.
 *     (So, if X were at 123,456 and Y were at 121,464, then Z would be at 122,460.)
 */
export const parseLine = (line: string): [Node, Descriptor][] => {
    const [node, ...tokens] = line.split(" ") as [Node, ...string[]];
    let x: number | undefined;
    let y: number | undefined;
    let from: Node | undefined;
    const between: Node[] = [];
    let offsetX: number | undefined;
    let offsetY: number | undefined;

    let mode: "at" | "from" | "between" | "reflected" | undefined;
    for (const token of tokens) {
        switch (mode) {
            case "at":
                [x, y] = token.split(",").map(Number);
                break;
            case "from":
                if (token === "from") {
                    continue;
                } else {
                    from = token;
                }
                break;
            case "between":
                if (token === "and") continue;
                between.push(token);
                break;
            default: {
                if (token === "at") {
                    mode = "at";
                    continue;
                } else if (token === "between") {
                    mode = "between";
                    continue;
                } else if (token === "is") {
                    // "is" token can be ignored as it doesn't change the mode
                    continue;
                } else {
                    mode = "from";
                    [offsetX, offsetY] = token.split(",").map(Number);
                }
            }
        }
    }
    switch (mode) {
        case "at":
            if (x === undefined || y === undefined) {
                throw new Error(`Coordinates not defined for node ${node}`);
            }
            return [[node, { x, y, mode }]];
        case "from":
            if (from === undefined) {
                throw new Error(`From node not defined for node ${node}`);
            }
            if (offsetX === undefined || offsetY === undefined) {
                throw new Error(`Offset coordinates not defined for node ${node}`);
            }
            return [
                [node, { offsetX, offsetY, mode, from }],
                [from, { offsetX: -offsetX, offsetY: -offsetY, mode, from: node }],
            ];
        case "between":
            if (between.length < 2) {
                throw new Error(`Between nodes not defined for node ${node}`);
            }
            return [
                [node, { mode, between }],
                [between[0], { mode: "reflected", reflectedFrom: between[1], reflectedThrough: node }],
                [between[1], { mode: "reflected", reflectedFrom: between[0], reflectedThrough: node }],
            ];
        default:
            throw new Error(`Unknown mode: ${mode}`);
    }
};

export const parseInput = (input: string[]) => {
    const parsed = input.flatMap(parseLine);

    const reference = new Map<Node, Set<Descriptor>>();
    for (const [node, descriptor] of parsed) {
        const set = reference.getOrInsertComputed(node, () => new Set<Descriptor>());
        set.add(descriptor);
    }
    return reference;
};

const resolving = new Set<Node>();
const cache = new Map<Node, Coordinates>();

export const getCoordinates = (node: Node, reference: Map<Node, Set<Descriptor>>): Coordinates | undefined => {
    if (cache.has(node)) {
        return cache.get(node);
    }

    if (resolving.has(node)) {
        console.warn(`Circular reference detected for node ${node}`);
        return undefined;
    }

    resolving.add(node);
    try {
        const descriptors = reference.get(node);
        if (!descriptors || descriptors.size === 0) {
            console.warn(`Descriptor not found for node ${node}`);
            return undefined;
        }

        for (const descriptor of descriptors) {
            switch (descriptor.mode) {
                case "at": {
                    const { x, y } = descriptor;
                    const result = { x, y };
                    cache.set(node, result);
                    return result;
                }
                case "from": {
                    const { offsetX, offsetY, from } = descriptor;
                    const ref = getCoordinates(from, reference);
                    if (!ref) continue;

                    const result = { x: ref.x + offsetX, y: ref.y + offsetY };
                    cache.set(node, result);
                    return result;
                }
                case "between": {
                    const a = getCoordinates(descriptor.between[0], reference);
                    const b = getCoordinates(descriptor.between[1], reference);
                    if (!a || !b) continue;
                    const result = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
                    cache.set(node, result);
                    return result;
                }
                case "reflected": {
                    const { reflectedFrom, reflectedThrough } = descriptor;
                    const from = getCoordinates(reflectedFrom, reference);
                    const through = getCoordinates(reflectedThrough, reference);
                    if (!from || !through) continue;
                    const result = { x: 2 * through.x - from.x, y: 2 * through.y - from.y };
                    cache.set(node, result);
                    return result;
                }
            }
        }
    } finally {
        resolving.delete(node);
    }
    return undefined;
};

// ---- Section 2: Improved Solution for Part 2 ---- //

/**
 * An equation is then that shape set equal to zero. Move everything to one side:
 *
 * ┌──────────────────────┬─────────────────────┬──────────┬────────────────────┐
 * │         Line         │ Equation (x values) │ Constant │    Multipliers     │
 * ├──────────────────────┼─────────────────────┼──────────┼────────────────────┤
 * │ N is at 5,7          │ N − 5 = 0           │ −5       │ N: 1               │
 * ├──────────────────────┼─────────────────────┼──────────┼────────────────────┤
 * │ N is 3,4 from M      │ N − M − 3 = 0       │ −3       │ N: 1, M: −1        │
 * ├──────────────────────┼─────────────────────┼──────────┼────────────────────┤
 * │ N is between P and Q │ 2N − P − Q = 0      │ 0        │ N: 2, P: −1, Q: −1 │
 * └──────────────────────┴─────────────────────┴──────────┴────────────────────┘
 */
export type Equation = {
    constantX: number;
    constantY: number;
    multipliers: Map<Node, number>;
};

export const createEquation = (line: string): Equation => {
    const [node, ...tokens] = line.split(" ") as [Node, ...string[]];
    let x: number | undefined;
    let y: number | undefined;
    let from: Node | undefined;
    const between: Node[] = [];
    let offsetX: number | undefined;
    let offsetY: number | undefined;

    let mode: "at" | "from" | "between" | undefined;
    for (const token of tokens) {
        switch (mode) {
            case "at":
                [x, y] = token.split(",").map(Number);
                break;
            case "from":
                if (token === "from") {
                    continue;
                } else {
                    from = token;
                }
                break;
            case "between":
                if (token === "and") continue;
                between.push(token);
                break;
            default: {
                if (token === "at") {
                    mode = "at";
                    continue;
                } else if (token === "between") {
                    mode = "between";
                    continue;
                } else if (token === "is") {
                    // "is" token can be ignored as it doesn't change the mode
                    continue;
                } else {
                    mode = "from";
                    [offsetX, offsetY] = token.split(",").map(Number);
                }
            }
        }
    }
    /*
     *  ┌──────────────────────┬────────────────────┬───────────┬───────────┐
     *  │         Line         │    Multipliers     │ constantX │ constantY │
     *  ├──────────────────────┼────────────────────┼───────────┼───────────┤
     *  │ N is at x,y          │ N: 1               │ −x        │ −y        │
     *  ├──────────────────────┼────────────────────┼───────────┼───────────┤
     *  │ N is dx,dy from M    │ N: 1, M: −1        │ −dx       │ −dy       │
     *  ├──────────────────────┼────────────────────┼───────────┼───────────┤
     *  │ N is between P and Q │ N: 2, P: −1, Q: −1 │ 0         │ 0         │
     *  └──────────────────────┴────────────────────┴───────────┴───────────┘
     */
    const multipliers = new Map<Node, number>();

    switch (mode) {
        case "at":
            if (x === undefined || y === undefined) {
                throw new Error(`Coordinates not defined for node ${node}`);
            }
            multipliers.set(node, 1);

            return {
                constantX: -x,
                constantY: -y,
                multipliers,
            };
        case "from":
            if (from === undefined) {
                throw new Error(`From node not defined for node ${node}`);
            }
            if (offsetX === undefined || offsetY === undefined) {
                throw new Error(`Offset coordinates not defined for node ${node}`);
            }
            multipliers.set(node, 1);
            multipliers.set(from, (multipliers.get(from) ?? 0) - 1);
            return {
                constantX: -offsetX,
                constantY: -offsetY,
                multipliers,
            };
        case "between":
            if (between.length < 2) {
                throw new Error(`Between nodes not defined for node ${node}`);
            }
            multipliers.set(node, 2);
            multipliers.set(between[0], (multipliers.get(between[0]) ?? 0) - 1);
            multipliers.set(between[1], (multipliers.get(between[1]) ?? 0) - 1);
            return {
                constantX: 0,
                constantY: 0,
                multipliers,
            };
        default:
            throw new Error(`Unknown mode: ${mode}`);
    }
};

export const parseEquations = (input: string[]) => {
    const parsed = input.map(createEquation);
    return parsed;
};

export const solveEquationForLocation = (equation: Equation, location: Node) => {
    const k = equation.multipliers.get(location);
    if (k === undefined) throw new Error(`Location ${location} not found in equation`);
    if (k === 0) throw new Error(`Location ${location} has a zero multiplier in equation`);

    const multipliers = new Map<Node, number>();

    for (const [loc, multiplier] of equation.multipliers) {
        if (loc === location) continue;
        multipliers.set(loc, -multiplier / k);
    }

    const constantX = -equation.constantX / k;
    const constantY = -equation.constantY / k;

    const result = { multipliers, constantX, constantY };
    return result;
};

export const substituteExpressionForLocation = (equation: Equation, location: Node, locationEquation: Equation) => {
    const multipliers = new Map(equation.multipliers);

    const m = multipliers.get(location);
    if (m === undefined) throw new Error(`Location ${location} not found in equation`);

    multipliers.delete(location);

    for (const [loc, multiplier] of locationEquation.multipliers) {
        const existing = multipliers.get(loc) ?? 0;
        multipliers.set(loc, existing + m * multiplier);
    }

    const constantX = equation.constantX + m * locationEquation.constantX;
    const constantY = equation.constantY + m * locationEquation.constantY;

    for (const [loc, multiplier] of multipliers) {
        if (multiplier === 0) multipliers.delete(loc);
    }

    return { multipliers, constantX, constantY };
};

export const solveEquations = (equations: Equation[]) => {
    const solved = new Map<Node, Equation>();

    for (let equation of equations) {
        for (const location of equation.multipliers.keys()) {
            if (solved.has(location)) {
                equation = substituteExpressionForLocation(equation, location, solved.get(location)!);
            }
        }

        if (equation.multipliers.size === 0) {
            if (equation.constantX !== 0 || equation.constantY !== 0) {
                console.warn("Contradictory equation found");
            }
            continue;
        }

        const locationToSolve = equation.multipliers.keys().next().value!;
        const solvedEquation = solveEquationForLocation(equation, locationToSolve);

        for (const [loc, expr] of solved) {
            if (expr.multipliers.has(locationToSolve)) {
                solved.set(loc, substituteExpressionForLocation(expr, locationToSolve, solvedEquation));
            }
        }

        solved.set(locationToSolve, solvedEquation);
    }

    return solved;
};
