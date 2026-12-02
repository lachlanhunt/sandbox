import { countValues } from "../utils/maths.ts";

const MAXIMAL_DISTANCE_ORDER = "rvbgyo";

export function* getWaypoints() {
    while (true) {
        yield* "roygbv";
    }
}

export const travel = (program: string) => {
    const waypoints = getWaypoints();
    let count = 0;

    waypoints.next();

    for (const char of program) {
        let next;
        do {
            next = waypoints.next().value;
            count++;
        } while (next !== char);
    }
    return count;
};

export const travel2 = (program: Iterable<string>) => {
    let distance = 0;
    let currentWaypoint = "r";

    for (const char of program) {
        distance += distanceBetween(currentWaypoint, char);
        currentWaypoint = char;
    }
    return distance;
};

const indexes: Record<string, number> = {
    r: 0,
    o: 1,
    y: 2,
    g: 3,
    b: 4,
    v: 5,
};

const distanceBetween = (from: string, to: string) => {
    return (indexes[to] + 6 - indexes[from]) % 6 || 6; // A distance of 0 is really a distance of 6 because it loops over all waypoints to get there.
};

export const sortProgram = (program: string) => {
    return program
        .split("")
        .sort((a, b) => {
            return MAXIMAL_DISTANCE_ORDER.indexOf(a) - MAXIMAL_DISTANCE_ORDER.indexOf(b);
        })
        .join("");
};

export const sortProgram2 = function* (program: string) {
    yield* getSorted(program);
};

export const getSorted = function* (program: string) {
    const counts = countValues(program);
    for (const char of MAXIMAL_DISTANCE_ORDER) {
        for (let i = 0; i < (counts.get(char) ?? 0); i++) {
            yield char;
        }
    }
};
