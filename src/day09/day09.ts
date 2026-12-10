export const UP = 0b1000; // top edge
export const RIGHT = 0b0100; // right edge
export const DOWN = 0b0010; // bottom edge
export const LEFT = 0b0001; // left edge
type DIRECTION = typeof UP | typeof RIGHT | typeof DOWN | typeof LEFT;

export const UP_RIGHT = 0b11001100; // L
export const UP_DOWN = 0b10101010; // |
export const UP_LEFT = 0b10011001; // J
export const RIGHT_DOWN = 0b01100110; // F
export const RIGHT_LEFT = 0b01010101; // -
export const DOWN_LEFT = 0b00110011; // 7
export const OBSTRUCTION = 0b11110000; // #
export const DAMAGED = 0b00001111; // .

const ASCII_DRAWING_MAP: Record<number, string> = {
    [UP_LEFT]: "J",
    [UP_DOWN]: "|",
    [UP_RIGHT]: "L",
    [RIGHT_DOWN]: "F",
    [RIGHT_LEFT]: "-",
    [DOWN_LEFT]: "7",
    [OBSTRUCTION]: "#",
    [DAMAGED]: ".",
};

const ASCII_PARSE_MAP: Record<string, number> = {
    L: UP_RIGHT,
    "|": UP_DOWN,
    J: UP_LEFT,
    F: RIGHT_DOWN,
    "-": RIGHT_LEFT,
    "7": DOWN_LEFT,
    "#": OBSTRUCTION,
    ".": DAMAGED,
};

const SQUARE_DRAWING_MAP: Record<number, string> = {
    [UP_LEFT]: "┘",
    [UP_DOWN]: "│",
    [UP_RIGHT]: "└",
    [RIGHT_DOWN]: "┌",
    [RIGHT_LEFT]: "─",
    [DOWN_LEFT]: "┐",
    [OBSTRUCTION]: "☐",
    [DAMAGED]: ".",
};

const ROUNDED_DRAWING_MAP: Record<number, string> = {
    [UP_LEFT]: "╯",
    [UP_DOWN]: "│",
    [UP_RIGHT]: "╰",
    [RIGHT_DOWN]: "╭",
    [RIGHT_LEFT]: "─",
    [DOWN_LEFT]: "╮",
    [OBSTRUCTION]: "▢",
    [DAMAGED]: ".",
};

export const parseLine = (line: string) => {
    const data = new Uint8Array(line.length);
    for (let i = 0; i < line.length; i++) {
        data[i] = ASCII_PARSE_MAP[line[i]] ?? DAMAGED;
    }
    return data;
};

export const convertLineToString = (line: Uint8Array) => {
    return convertLineToDrawing(line, "ascii");
};

export const convertLineToDrawing = (line: Uint8Array, mode: "square" | "rounded" | "ascii" = "square") => {
    let result = "";
    for (const element of line) {
        if (mode === "square") {
            result += SQUARE_DRAWING_MAP[element] ?? ".";
        } else if (mode === "rounded") {
            result += ROUNDED_DRAWING_MAP[element] ?? ".";
        } else {
            result += ASCII_DRAWING_MAP[element] ?? ".";
        }
    }
    return result;
};

export const processEdges = (data: Uint8Array, state: "top" | "bottom" | "middle" = "middle") => {
    const TOP_MASK = ~0b1000;
    const RIGHT_MASK = ~0b0100;
    const BOTTOM_MASK = ~0b0010;
    const LEFT_MASK = ~0b0001;

    data[0] &= LEFT_MASK;
    data[data.length - 1] &= RIGHT_MASK;

    let allowedMask;
    if (state === "top") {
        allowedMask = TOP_MASK;
    } else if (state === "bottom") {
        allowedMask = BOTTOM_MASK;
    } else {
        // Left and Right edges only
        return;
    }

    for (let i = 0; i < data.length; i++) {
        data[i] &= allowedMask;
    }
};

export const countLowerBits = (cell: number) => {
    let count = 0;
    let n = cell & 0b1111;
    while (n) {
        count += n & 1;
        n >>= 1;
    }
    return count;
};

export const isDamaged = (cell: number) => {
    return countLowerBits(cell) !== 2 && cell !== OBSTRUCTION;
};

export const checkNeighbour = (grid: Uint8Array[], row: number, col: number, direction: DIRECTION) => {
    if (row < 0 || row >= grid.length || col < 0 || col >= grid[row].length) {
        return [false, false];
    }

    const cell = grid[row][col];
    const allowed = !!(cell & direction);
    const required = !!((cell >> 4) & direction);
    return [allowed, required];
};

export const updateCell = (grid: Uint8Array[], row: number, col: number) => {
    let cell = grid[row][col];

    if (!isDamaged(cell)) {
        return false;
    }

    const up = cell & 0b1000; // top edge
    const right = cell & 0b0100; // right edge
    const down = cell & 0b0010; // bottom edge
    const left = cell & 0b0001; // left edge

    if (up) {
        const [allowed, required] = checkNeighbour(grid, row - 1, col, DOWN);

        // If the neighbour's allowed mask excludes the direction back towards this cell, clear the direction here.
        if (!allowed) {
            cell &= ~UP;
        }

        // If the neighbour both requires and allows the direction back, set it as required here.
        if (allowed && required) {
            cell |= UP << 4;
        }
    }

    if (right) {
        const [allowed, required] = checkNeighbour(grid, row, col + 1, LEFT);
        if (!allowed) {
            cell &= ~RIGHT;
        }
        if (allowed && required) {
            cell |= RIGHT << 4;
        }
    }
    if (down) {
        const [allowed, required] = checkNeighbour(grid, row + 1, col, UP);
        if (!allowed) {
            cell &= ~DOWN;
        }
        if (allowed && required) {
            cell |= DOWN << 4;
        }
    }
    if (left) {
        const [allowed, required] = checkNeighbour(grid, row, col - 1, RIGHT);
        if (!allowed) {
            cell &= ~LEFT;
        }
        if (allowed && required) {
            cell |= LEFT << 4;
        }
    }

    // If allowed or required now has exactly 2 bits, set both to those 2 bits.
    const lowerBits = cell & 0b1111;
    const upperBits = (cell >> 4) & 0b1111;
    if (countLowerBits(lowerBits) === 2) {
        cell = (lowerBits << 4) | lowerBits;
    } else if (countLowerBits(upperBits) === 2) {
        cell = (upperBits << 4) | upperBits;
    }

    const didCellChange = cell !== grid[row][col];
    grid[row][col] = cell;

    return didCellChange;
};

export const processGrid = (grid: Uint8Array[]) => {
    const queue: [number, number][] = [];
    const enqueueNeighbours = (row: number, col: number) => {
        if (row - 1 >= 0) queue.push([row - 1, col]);
        if (row + 1 < grid.length) queue.push([row + 1, col]);
        if (col - 1 >= 0) queue.push([row, col - 1]);
        if (col + 1 < grid[row].length) queue.push([row, col + 1]);
    };

    for (let row = 0; row < grid.length; row++) {
        for (let col = 0; col < grid[row].length; col++) {
            if (updateCell(grid, row, col)) {
                enqueueNeighbours(row, col);
            }
        }
    }

    while (queue.length > 0) {
        const [row, col] = queue.pop()!;
        if (updateCell(grid, row, col)) {
            enqueueNeighbours(row, col);
        }
    }
};

/*
  ┌────────────────────┬───────┬───────────┐
  │      Constant      │ Shape │ Base cost │
  ├────────────────────┼───────┼───────────┤
  │ UP_DOWN            │ |     │ 2         │
  ├────────────────────┼───────┼───────────┤
  │ RIGHT_LEFT         │ -     │ 3         │
  ├────────────────────┼───────┼───────────┤
  │ RIGHT_DOWN         │ F     │ 5         │
  ├────────────────────┼───────┼───────────┤
  │ DOWN_LEFT          │ 7     │ 7         │
  ├────────────────────┼───────┼───────────┤
  │ UP_RIGHT           │ L     │ 11        │
  ├────────────────────┼───────┼───────────┤
  │ UP_LEFT            │ J     │ 13        │
  └────────────────────┴───────┴───────────┘
*/
const COST_BASIS: Record<number, number> = {
    [UP_DOWN]: 2,
    [RIGHT_LEFT]: 3,
    [RIGHT_DOWN]: 5,
    [DOWN_LEFT]: 7,
    [UP_RIGHT]: 11,
    [UP_LEFT]: 13,
};

export const getCellCost = (cell: number, row: number, col: number) => {
    return (COST_BASIS[cell] ?? 0) * (1 + row + col * 1000);
};

export const evaluateCost = (grid: Uint8Array[]) => {
    let cost = 0;
    for (let i = 0; i < grid.length; i++) {
        const row = grid[i];
        for (let j = 0; j < row.length; j++) {
            const cell = row[j];
            cost += getCellCost(cell, i, j);
        }
    }
    return cost;
};
