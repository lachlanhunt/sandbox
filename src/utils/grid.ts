/**
 * A grid of rows that can each be indexed by column: `string[]`, `string[][]` and `Uint8Array[]` all fit.
 */
export type GridLine<Cell = string> = ArrayLike<Cell>;
export type Grid<Cell = string> = ArrayLike<GridLine<Cell>>;

export type CompassDirection = (typeof directions)[number];
export type Position = [row: number, col: number];
export type DirectionBitwise = 0b0001 | 0b0010 | 0b0100 | 0b1000;

export type Frequency = string & {};
export type Locations = Position[] | Iterable<Position>;
export type LocationMap = Map<Frequency, Locations>;

export const directions = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"] as const;

export function* findValueCoords<Cell>(grid: Grid<Cell>, value: Cell): Generator<Position, void, unknown> {
    for (let row = 0; row < grid.length; row++) {
        const line = grid[row];
        for (let col = 0; col < line.length; col++) {
            if (line[col] === value) {
                yield [row, col];
            }
        }
    }
}

export function findStartingPosition<Cell>(grid: Grid<Cell>, letter: Cell): Position {
    for (let row = 0; row < grid.length; row++) {
        const line = grid[row];
        for (let col = 0; col < line.length; col++) {
            if (line[col] === letter) {
                return [row, col];
            }
        }
    }
    return [-1, -1];
}

export const isOutOfBounds = <Cell>(grid: Grid<Cell>, [row, col]: Position) => {
    return row < 0 || row >= grid.length || col < 0 || col >= grid[row].length;
};

export const isInBounds = <Cell>(grid: Grid<Cell>, [row, col]: Position) => {
    return !isOutOfBounds(grid, [row, col]);
};

export const nextCoordinatesInDirection = ([row, col]: Position, direction: CompassDirection): Position => {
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

export function* coordinatesFromDirection<Cell>(grid: Grid<Cell>, [row, col]: Position, direction: CompassDirection) {
    let coords: Position = [row, col];

    while (!isOutOfBounds(grid, coords)) {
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

export const nextCoordinatesInDirectionBitwise = ([row, col]: Position, direction: DirectionBitwise): Position => {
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

export const parseMap = (input: Grid<Frequency>): LocationMap => {
    const frequencyLocations: LocationMap = new Map();
    for (let row = 0; row < input.length; row++) {
        for (let col = 0; col < input[row].length; col++) {
            const frequency = input[row][col];
            if (frequency === ".") {
                continue;
            }
            const antennas = (frequencyLocations.get(frequency) ?? []) as Position[];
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
