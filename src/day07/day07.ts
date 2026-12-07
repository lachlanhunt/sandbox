// import type { Coordinates } from "../utils/coordinates.ts";
import type { Coordinates } from "../utils/coordinates.ts";
import type { Node } from "../utils/graph.ts";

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
      };

/**
 *
 * Parses a line describing coordinates and relationships between locations.
 * line X is at 123,456 means that location X is at coordinates 123,456.
 * Y is -2,+8 from X means that location Y's coordinates can be found by starting at location X and then going -2,+8 from there. (So, if X were at 123,456, then Y would be at 121,464.)
 * Z is between X and Y means that location Z is exactly halfway between locations X and Y. (So, if X were at 123,456 and Y were at 121,464, then Z would be at 122,460.)
 */
export const parseLine = (line: string): [Node, Descriptor] => {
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
    switch (mode) {
        case "at":
            if (x === undefined || y === undefined) {
                throw new Error(`Coordinates not defined for node ${node}`);
            }
            return [node, { x, y, mode }];
        case "from":
            if (from === undefined) {
                throw new Error(`From node not defined for node ${node}`);
            }
            if (offsetX === undefined || offsetY === undefined) {
                throw new Error(`Offset coordinates not defined for node ${node}`);
            }
            return [node, { offsetX, offsetY, mode, from }];
        case "between":
            if (between.length < 2) {
                throw new Error(`Between nodes not defined for node ${node}`);
            }
            return [node, { mode, between }];
        default:
            throw new Error(`Unknown mode: ${mode}`);
    }
};

export const parseInput = (input: string[]) => {
    return new Map(input.map(parseLine));
};

export const getCoordinates = (node: Node, reference: Map<Node, Descriptor>): Coordinates | undefined => {
    const descriptor = reference.get(node);
    if (!descriptor) {
        console.warn(`Descriptor not found for node ${node}`);
        return undefined;
    }

    switch (descriptor.mode) {
        case "at": {
            const { x, y } = descriptor;
            return { x, y };
        }
        case "from": {
            const { offsetX, offsetY, from } = descriptor;
            const ref = getCoordinates(from, reference);
            if (!ref) return undefined;
            return { x: ref.x + offsetX, y: ref.y + offsetY };
        }
        case "between": {
            const a = getCoordinates(descriptor.between[0], reference);
            const b = getCoordinates(descriptor.between[1], reference);
            if (!a || !b) return undefined;
            return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        }
    }
};
