import { aStar } from "../utils/graph.ts";
import { isOutOfBounds, type Grid, type Position } from "../utils/grid.ts";
import { findOccurrencesInGrid } from "../utils/parsing.ts";

export const parseGrids = (lines: string[]) => {
    const grids: Grid<string>[] = [];

    let currentGrid = [];
    for (const line of lines) {
        if (line.trim() === "") {
            if (currentGrid.length > 0) {
                grids.push(currentGrid);
                currentGrid = [];
            }
        } else {
            currentGrid.push(line);
        }
    }
    if (currentGrid.length > 0) {
        grids.push(currentGrid);
    }
    return grids;
};

export const findRobots = (grid: Grid<string>) => {
    const occurrences = findOccurrencesInGrid(grid, (value) => value === "@");
    return occurrences.map(({ row, col }) => [row, col] as Position);
};

export const findShelters = (grid: Grid<string>) => {
    const occurrences = findOccurrencesInGrid(grid, (value) => value === "S");
    return occurrences.map(({ row, col }) => [row, col] as Position);
};

export const createGetNeighbours = (grid: Grid<string>) => {
    const deltas = [
        [-1, 0], // Up
        [0, 1], // Right
        [1, 0], // Down
        [0, -1], // Left
    ];

    return (positions: Position[]) => {
        const neighbours: Position[][] = deltas.map(([dRow, dCol]) => {
            return positions.map(([row, col]) => {
                const newRow = row + dRow;
                const newCol = col + dCol;

                if (!isOutOfBounds(grid, [newRow, newCol]) && grid[newRow][newCol] !== "#") {
                    return [newRow, newCol];
                }
                return [row, col];
            });
        });
        return neighbours;
    };
};

export const toKeyString = (position: Position[]) => {
    return position.map(([row, col]) => `${row},${col}`).join("|");
};

export const createToKey = (grid: Grid<string>, regionMaps: Map<number, [number, number]>[]) => {
    const multipliers = regionMaps.reduce(
        (acc, map) => {
            const prev = acc.at(-1) ?? 1;
            acc.push(prev * map.size);
            return acc;
        },
        [1],
    );

    return (positions: Position[]) => {
        return positions.reduce((acc, [row, col], index) => {
            const regionMap = regionMaps[index];
            const gridIndex = row * grid[0].length + col;
            const [regionIndex] = regionMap.get(gridIndex) ?? [];
            if (regionIndex === undefined) {
                throw new Error(`Region index not found for grid index ${gridIndex}`);
            }
            acc += regionIndex * multipliers[index];
            if (acc > Number.MAX_SAFE_INTEGER) {
                throw new Error(`Accumulator exceeded safe integer limit`);
            }
            return acc;
        }, 0);
    };
};

export const createVisit = (shelters: Position[], toKey: (positions: Position[]) => string | number = toKeyString) => {
    const goalKey = toKey(shelters);

    return (positions: Position[]) => toKey(positions) === goalKey;
};

export const createRegionMappingVisitor = (grid: Grid<string>) => {
    const regionMap = new Map<number, [number, number]>();
    let nextRegionIndex = 0;
    return {
        visit: ([[row, col]]: Position[], distance: number) => {
            const gridIndex = row * grid[0].length + col;
            regionMap.set(gridIndex, [nextRegionIndex++, distance]);
            return false;
        },
        regionMap,
    };
};

export const createEstimate = (grid: Grid<string>, regionMaps: Map<number, [number, number]>[]) => {
    const regionMap = new Map(regionMaps.flatMap((map) => map.entries().toArray()));
    return (positions: Position[]) => {
        const distances = positions.map(([row, col]) => {
            const gridIndex = row * grid[0].length + col;
            const [, distance] = regionMap.get(gridIndex) ?? [];
            if (distance === undefined) {
                throw new Error(`Distance not found for grid index ${gridIndex}`);
            }
            return distance;
        });
        return Math.max(...distances);
    };
};

export const moveRobotsToShelters = (
    grid: Grid<string>,
    robots: Position[],
    shelters: Position[],
    toKey: (positions: Position[]) => string | number = toKeyString,
    estimate: (positions: Position[]) => number = () => 0,
): number => {
    const visit = createVisit(shelters, toKey);
    const getNeighbours = createGetNeighbours(grid);

    const { found, distance } = aStar(robots, getNeighbours, visit, toKey, estimate);
    if (!found) {
        return -1;
    }

    return distance;
};

export const mapRegions = (grid: Grid<string>, startingPoints: Position[]) => {
    return startingPoints.map(([row, col]) => {
        const { visit, regionMap } = createRegionMappingVisitor(grid);
        aStar([[row, col]], createGetNeighbours(grid), visit, toKeyString, () => 0);
        return regionMap;
    });
};
