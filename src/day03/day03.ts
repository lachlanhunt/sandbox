export type Cell = [number, number];

const isTreeCell = (input: string[][], row: number, col: number) => {
    return input[row][col] === "#";
};

export const isTreeSquare = ([a, b, c, d]: string[]) => {
    return a === "#" && a === b && a === c && a === d;
};

export type GetCornersWithOffsetsParams = { row: number; col: number; offsetA: number; offsetB: number };
export const getCornersWithOffsets = ({ row, col, offsetA, offsetB }: GetCornersWithOffsetsParams) => {
    const a: Cell = [row, col];
    const b: Cell = [row + offsetB, col + offsetA];
    const c: Cell = [row + offsetA + offsetB, col + offsetA - offsetB];
    const d: Cell = [row + offsetA, col - offsetB];
    return [a, b, c, d];
};

export type GetSquareCoordsParams = { row: number; col: number; size: number };
export const getSquareCoords = ({ row, col, size }: GetSquareCoordsParams) => {
    return getCornersWithOffsets({ row, col, offsetA: size - 1, offsetB: 0 });
};

// Part 1: Check squares, not rotated
export type CheckSquareParams = { grid: string[][]; row: number; col: number; size: number };
export const checkSquare = ({ grid, row, col, size }: CheckSquareParams) => {
    const cells = getSquareCoords({ row, col, size }).map(([r, c]) => grid[r][c]);

    return isTreeSquare(cells);
};

export const getRotatedSquareCoords = function* (grid: string[][], row: number, col: number) {
    const maxOffsetCol = grid[0].length - col;
    const maxOffsetRow = grid.length - row - 1;

    for (let offsetB = 0; offsetB < maxOffsetRow; offsetB++) {
        for (let offsetA = 1; offsetA < maxOffsetCol; offsetA++) {
            const coords = getCornersWithOffsets({ row, col, offsetA, offsetB });
            if (coords.some(([r, c]) => r < 0 || r >= grid.length || c < 0 || c >= grid[0].length)) {
                continue;
            }
            yield coords;
        }
    }
};

export const countSquares = (input: string[][]) => {
    let count = 0;
    for (let row = 0; row < input.length; row++) {
        const line = input[row];
        for (let col = 0; col < line.length; col++) {
            for (let size = 2; size <= Math.min(input.length - row, line.length - col); size++) {
                if (checkSquare({ grid: input, row, col, size })) {
                    count++;
                }
            }
        }
    }
    return count;
};

export const countRotatedSquares = (input: string[][]) => {
    let count = 0;
    for (let row = 0; row < input.length; row++) {
        const line = input[row];
        for (let col = 0; col < line.length; col++) {
            if (isTreeCell(input, row, col)) {
                const allRotatedSquares = Array.from(getRotatedSquareCoords(input, row, col));
                for (const coords of allRotatedSquares) {
                    const cells = coords.map(([r, c]) => {
                        return input[r][c];
                    });
                    if (isTreeSquare(cells)) {
                        count++;
                    }
                }
            }
        }
    }

    return count;
};
