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

export const sortProgram = (program: string) => {
    return program
        .split("")
        .sort((a, b) => {
            return MAXIMAL_DISTANCE_ORDER.indexOf(a) - MAXIMAL_DISTANCE_ORDER.indexOf(b);
        })
        .join("");
};
