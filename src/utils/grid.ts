export type Graph = string[];
export type Direction = (typeof directions)[number];
export type Coordinates = [number, number];
export type DirectionBitwise = 0b0001 | 0b0010 | 0b0100 | 0b1000;

export type Frequency = string & {};
export type Locations = Coordinates[] | Iterable<Coordinates>;
export type UniqueLocations = Set<string>;
export type LocationMap = Map<Frequency, Locations>;

export const directions = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"] as const;

export function* findLetterCoords(graph: Graph, letter: string): Generator<Coordinates, void, unknown> {
    const rows = graph.length;

    for (let row = 0; row < rows; row++) {
        const line = graph[row];
        let col = -1;

        while ((col = line.indexOf(letter, col + 1)) !== -1) {
            yield [row, col];
        }
    }
}

export function findStartingPosition(graph: Graph, letter: string) {
    const rows = graph.length;

    for (let row = 0; row < rows; row++) {
        const line = graph[row];

        const col = line.indexOf(letter);

        if (col !== -1) {
            return [row, col] as Coordinates;
        }
    }
    return [-1, -1] as Coordinates;
}

export const isOutOfBounds = (graph: Graph, [row, col]: Coordinates) => {
    return row < 0 || row >= graph.length || col < 0 || col >= (graph[0]?.length ?? 0);
};

export const isInBounds = (map: Graph, [row, col]: Coordinates) => {
    return !isOutOfBounds(map, [row, col]);
};

export const nextCoordinatesInDirection = ([row, col]: Coordinates, direction: Direction): Coordinates => {
    switch (direction) {
        case "N":
            return [row - 1, col];
        case "NE":
            return [row - 1, col + 1];
        case "E":
            return [row, col + 1];
        case "SE":
            return [row + 1, col + 1];
        case "S":
            return [row + 1, col];
        case "SW":
            return [row + 1, col - 1];
        case "W":
            return [row, col - 1];
        case "NW":
            return [row - 1, col - 1];
    }
};

export function* coordinatesFromDirection(graph: Graph, [row, col]: Coordinates, direction: Direction) {
    let coords: Coordinates = [row, col];

    while (!isOutOfBounds(graph, coords)) {
        yield coords;

        coords = nextCoordinatesInDirection(coords, direction);
    }
}

export function* turnRightBitwise(initialDirection: DirectionBitwise): Generator<DirectionBitwise, never, void> {
    let current = initialDirection;
    while (true) {
        yield current;
        current = nextDirectionBitwise(current);
    }
}

export const nextDirectionBitwise = (direction: DirectionBitwise) => {
    return ((direction << 1) % 16 || 1) as DirectionBitwise;
};

export const nextCoordinatesInDirectionBitwise = (
    [row, col]: Coordinates,
    direction: DirectionBitwise,
): Coordinates => {
    switch (direction) {
        case 0b0001:
            return [row - 1, col];
        case 0b0010:
            return [row, col + 1];
        case 0b0100:
            return [row + 1, col];
        case 0b1000:
            return [row, col - 1];
    }
};

export const createGraphWithObstacle = (graph: Graph, [row, col]: Coordinates) => {
    const newGraph = [...graph];
    newGraph[row] = newGraph[row].slice(0, col) + "O" + newGraph[row].slice(col + 1); //?
    return newGraph;
};

export const parseMap: (map: Frequency[]) => LocationMap = (input) => {
    const frequencyLocations: LocationMap = new Map();
    for (let row = 0; row < input.length; row++) {
        for (let col = 0; col < input[row].length; col++) {
            const frequency = input[row][col];
            if (frequency === ".") {
                continue;
            }
            const antennas = (frequencyLocations.get(frequency) ?? []) as Coordinates[];
            antennas.push([row, col]);
            frequencyLocations.set(frequency, antennas);
        }
    }
    return frequencyLocations;
};

export function* getUniqueLocations(antinodeMap: LocationMap) {
    const uniqueLocations = new Set();

    for (const locations of antinodeMap.values()) {
        for (const coordinates of locations) {
            const key = coordinates.join(",");
            const hasKey = uniqueLocations.has(key);
            if (!hasKey) {
                uniqueLocations.add(key);
                yield coordinates;
            }
        }
    }
}
