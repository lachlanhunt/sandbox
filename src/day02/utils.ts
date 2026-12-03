import { countValues } from "../utils/maths.ts";

const MAXIMAL_DISTANCE_ORDER = "rvbgyo";

export const travel = (program: Iterable<string>) => {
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

export const sortProgram = function* (program: string) {
    const counts = countValues(program);
    for (const char of MAXIMAL_DISTANCE_ORDER) {
        const len = counts.get(char) ?? 0;
        for (let i = 0; i < len; i++) {
            yield char;
        }
    }
};

export const calculatedSortedDistance = (program: string) => {
    const counts = countValues(program);

    const penalty = [...MAXIMAL_DISTANCE_ORDER].map((char) => counts.get(char) ?? 0).findLastIndex((n) => n !== 0); //?

    return program.length * 6 - penalty;
};
