import { aStar } from "./graph.ts";
import { isOutOfBounds, type Grid, type Position } from "./grid.ts";

const deltas = [
    [-1, 0], // Up
    [0, 1], // Right
    [1, 0], // Down
    [0, -1], // Left
];

const isNotWall = (cell: string) => cell !== "#";

/**
 * Creates a neighbour function for a single walker moving through a grid.
 *
 * @param grid The grid being searched
 * @param isOpen Whether a cell can be entered
 * @returns A function giving the open cells up, right, down and left of a position
 */
export const createGetNeighbours = (grid: Grid<string>, isOpen: (cell: string) => boolean = isNotWall) => {
    return ([row, col]: Position) => {
        const neighbours: Position[] = [];
        for (const [dRow, dCol] of deltas) {
            const next: Position = [row + dRow, col + dCol];
            if (!isOutOfBounds(grid, next) && isOpen(grid[next[0]][next[1]])) {
                neighbours.push(next);
            }
        }
        return neighbours;
    };
};

/**
 * Creates a neighbour function for searches where every walker moves in the same direction at once.
 *
 * @param grid The grid being searched
 * @param isOpen Whether a cell can be entered; a walker facing a cell that can't be entered stays where it is
 * @returns A function giving the four next states (up, right, down, left) for a state of walker positions
 */
export const createGetLockstepNeighbours = (grid: Grid<string>, isOpen: (cell: string) => boolean = isNotWall) => {
    return (positions: Position[]) => {
        const neighbours: Position[][] = deltas.map(([dRow, dCol]) => {
            return positions.map(([row, col]) => {
                const newRow = row + dRow;
                const newCol = col + dCol;

                if (!isOutOfBounds(grid, [newRow, newCol]) && isOpen(grid[newRow][newCol])) {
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

export const createRegionMappingVisitor = (grid: Grid<string>) => {
    const regionMap = new Map<number, [number, number]>();
    let nextRegionIndex = 0;
    return {
        visit: ([row, col]: Position, distance: number) => {
            const gridIndex = row * grid[0].length + col;
            regionMap.set(gridIndex, [nextRegionIndex++, distance]);
            return false;
        },
        regionMap,
    };
};

/**
 * Numbers every cell reachable from each starting point, recording its distance from that start.
 *
 * @returns One map per starting point, from each reachable cell's grid index to its `[regionIndex, distance]`
 */
export const mapRegions = (grid: Grid<string>, startingPoints: Position[]) => {
    const toGridIndex = ([row, col]: Position) => row * grid[0].length + col;

    return startingPoints.map((start) => {
        const { visit, regionMap } = createRegionMappingVisitor(grid);
        aStar(start, createGetNeighbours(grid), visit, toGridIndex, () => 0);
        return regionMap;
    });
};
