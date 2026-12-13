import { bfs } from "../utils/graph.ts";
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

export const createVisit = (shelters: Position[], toKey = toKeyString) => {
    const shelterKeys = new Set(shelters.map((shelter) => toKey([shelter])));

    return (positions: Position[]) => {
        return positions.every((position) => {
            const key = toKey([position]);
            return shelterKeys.has(key);
        });
    };
};

export const moveRobotsToShelters = (grid: Grid<string>, robots: Position[], toKey = toKeyString): number => {
    const shelters = findShelters(grid);
    const visit = createVisit(shelters);
    const getNeighbours = createGetNeighbours(grid);

    const { found, distance } = bfs(robots, getNeighbours, visit, toKey);
    if (!found) {
        return -1;
    }

    return distance;
};
