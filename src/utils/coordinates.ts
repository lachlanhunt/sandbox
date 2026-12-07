export type Coordinates = { x: number; y: number };

export const rotateCoordinates = (x: number, y: number, graphSquareSize: number, times = 1) => {
    times = times % 4;
    for (let i = 0; i < times; i++) {
        const temp = x;
        x = graphSquareSize - 1 - y;
        y = temp;
    }
    return { x, y };
};

export const flipCoordinates = ({ x, y }: Coordinates, graphSquareSize: number) => {
    return { x: graphSquareSize - 1 - x, y };
};

export const flipAndRotateCoordinates = ({ x, y }: Coordinates, graphSquareSize: number) => {
    // Rotate 90°, 180°, 270°
    const rotations = [0, 1, 2, 3].map((times) => rotateCoordinates(x, y, graphSquareSize, times));

    // Flip horizontally
    const { x: flippedX, y: flippedY } = flipCoordinates({ x, y }, graphSquareSize);

    const rotation2 = [0, 1, 2, 3].map((times) => rotateCoordinates(flippedX, flippedY, graphSquareSize, times));

    return [...rotations, ...rotation2];
};

/**
 *
 * @param param0 Grid position
 * @param param1 Target coordinates
 * @returns
 */
export const getOffsetFromCoordinates = ({ x, y }: Coordinates, { x: xCoord, y: yCoord }: Coordinates) => {
    return { offsetX: xCoord - x, offsetY: yCoord - y };
};

/**
 *
 * @param param0 Grid position
 * @param offsetX X offset
 * @param offsetY Y offset
 * @returns Transformed coordinates
 */
export const transformCoordinates = ({ x, y }: Coordinates, offsetX: number, offsetY: number) => {
    return { x: x + offsetX, y: y + offsetY };
};

export const compareCoordinates = (coordinates: Coordinates, expected: Coordinates) => {
    return coordinates.x === expected.x && coordinates.y === expected.y;
};
