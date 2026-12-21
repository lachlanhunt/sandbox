import { mapRegions } from "../utils/grid-search.ts";
import type { Grid, GridLine, Position } from "../utils/grid.ts";
import { parseChunks } from "../utils/parsing.ts";

export type DoorLabel = `t${number}` | `r${number}` | `b${number}` | `l${number}`;
export type DoorConnections = Map<DoorLabel, number>;
export type RoomMap = Map<DoorLabel, DoorConnections>;
export type RoomLabel = string;
export type Room = {
    map: RoomMap;
    horizontalEdgeDoors: number; // Doors are counted whether or not they are connected
    verticalEdgeDoors: number;
};

export type RoomDefinition = {
    recursive: Grid<string>;
    mundane: Grid<string>;
    layers: Room[]; // The index is the recursion depth
};

export type Rooms = Map<RoomLabel, RoomDefinition>;

export const parseRoomName = (line: string) => {
    const roomName = /Room "(.+?)"/.exec(line)?.[1] ?? "";
    if (!roomName) throw new Error(`Invalid room name line: ${line}`);
    return roomName;
};

export const parseRooms = (lines: string[]): Map<RoomLabel, RoomDefinition> => {
    const rooms = new Map<string, { recursive: Grid<string>; mundane: Grid<string>; layers: Room[] }>();

    let roomName: string | null = null;
    const grids: Grid<string>[] = [];

    for (const chunk of parseChunks(lines)) {
        if (roomName === null) {
            roomName = parseRoomName(chunk[0]);
        } else {
            grids.push(chunk);

            if (grids.length === 2) {
                const map: RoomMap = tracePaths(grids[1]);
                rooms.set(roomName, {
                    recursive: grids[0],
                    mundane: grids[1],
                    layers: [{ map, horizontalEdgeDoors: 1, verticalEdgeDoors: 1 }],
                });
                roomName = null;
                grids.length = 0;
            }
        }
    }

    return rooms;
};

// Finds doors in the mundane level grids.
// All doors are assumed to be in the middle of each edge of the grid.
export const findDoors = <T>(grid: Grid<T>) => {
    const numRows = grid.length;
    const numCols = grid[0].length;

    // Top, Right, Bottom, Left doors
    const doors: Position[] = [
        [0, Math.floor(numCols / 2)],
        [Math.floor(numRows / 2), numCols - 1],
        [numRows - 1, Math.floor(numCols / 2)],
        [Math.floor(numRows / 2), 0],
    ];
    return doors;
};

export const tracePaths = (grid: Grid<string>) => {
    const doors = findDoors(grid);
    const regionMaps = mapRegions(grid, doors);
    const width = grid[0].length;

    // Distance map keys are the letter t, r, b, l and the index from left to right / top to bottom as a string
    // e.g. t0, r0, b0, l0 for the first door, t1, r1, b1, l1 for the second door, etc.
    const doorLabels: DoorLabel[] = ["t0", "r0", "b0", "l0"];

    // Distances in cells from each door (rows) to each door (columns): top, right, bottom, left.
    const distances: RoomMap = new Map<DoorLabel, DoorConnections>(
        regionMaps
            .map((regionMap, i): [DoorLabel, DoorConnections] => [
                doorLabels[i],
                new Map(
                    doors
                        .map(([row, col], j) => {
                            if (i === j) return null; // Self reference, distance to itself is not needed
                            const distance = regionMap.get(row * width + col)?.[1] ?? null;
                            return distance === null ? null : [doorLabels[j], distance + 1];
                        })
                        .filter((x): x is [DoorLabel, number] => x !== null),
                ),
            ])
            .filter((entry) => entry[1].size !== 0),
    );

    return distances;
};

export const shiftDoorLabel = (doorLabel: DoorLabel, offset: number) => {
    const direction = doorLabel[0];
    const index = Number.parseInt(doorLabel.slice(1));
    return `${direction}${index + offset}` as DoorLabel;
};

export const translateDoorLabel = (
    doorLabel: DoorLabel,
    { horizontalShift = 0, verticalShift = 0 }: { horizontalShift?: number; verticalShift?: number },
) => {
    switch (doorLabel[0]) {
        case "t":
        case "b":
            return shiftDoorLabel(doorLabel, horizontalShift);
        case "l":
        case "r":
            return shiftDoorLabel(doorLabel, verticalShift);
        default:
            throw new Error(`Unknown door direction: ${doorLabel[0]}`);
    }
};

export const translateRoomDoors = (
    map: RoomMap,
    { horizontalShift = 0, verticalShift = 0 }: { horizontalShift?: number; verticalShift?: number },
) => {
    const translatedMap: RoomMap = new Map();

    // Top and Bottom door labels are offset by the horizontal shift
    // Left and Right door labels are offset by the vertical shift
    // The door label first needs to be
    for (const [doorLabel, connections] of map.entries()) {
        const translatedDoorLabel = translateDoorLabel(doorLabel, { horizontalShift, verticalShift });

        // Translate the connections by updating the keys to their translated door labels
        const copiedConnections: DoorConnections = new Map();
        for (const [connectedDoor, distance] of connections.entries()) {
            const translatedConnectedDoor = translateDoorLabel(connectedDoor, { horizontalShift, verticalShift });
            copiedConnections.set(translatedConnectedDoor, distance);
        }

        translatedMap.set(translatedDoorLabel, copiedConnections);
    }

    return translatedMap;
};

export const zeroPadDoorLabel = (doorLabel: DoorLabel) => {
    const direction = doorLabel[0];
    return `${direction}0${doorLabel.slice(1)}` as DoorLabel;
};

export const copyDoorsWithPaddedSeam = (source: RoomMap, destination: RoomMap, seamEdge: "t" | "r" | "b" | "l") => {
    for (const [doorLabel, connections] of source.entries()) {
        const copiedConnections: DoorConnections = new Map();
        for (const [connectedDoor, distance] of connections.entries()) {
            const direction = connectedDoor[0];

            if (direction === seamEdge) {
                const zeroPaddedConnectedDoor = zeroPadDoorLabel(connectedDoor);
                copiedConnections.set(zeroPaddedConnectedDoor, distance);
            } else {
                copiedConnections.set(connectedDoor, distance);
            }
        }

        const direction = doorLabel[0];
        if (direction === seamEdge) {
            const zeroPaddedDoorLabel = zeroPadDoorLabel(doorLabel);

            destination.set(zeroPaddedDoorLabel, copiedConnections);
        } else {
            destination.set(doorLabel, copiedConnections);
        }
    }
};

export const mergeRoomMaps = (map1: RoomMap, map2: RoomMap, align: "horizontal" | "vertical"): RoomMap => {
    const mergedMap: RoomMap = new Map();

    if (align === "horizontal") {
        copyDoorsWithPaddedSeam(map1, mergedMap, "r");
        copyDoorsWithPaddedSeam(map2, mergedMap, "l");
    } else {
        copyDoorsWithPaddedSeam(map1, mergedMap, "b");
        copyDoorsWithPaddedSeam(map2, mergedMap, "t");
    }
    return mergedMap;
};

export const removeDeadEndDoor = (map: RoomMap, doorLabel: DoorLabel) => {
    const connections = map.get(doorLabel);
    if (!connections) return;

    for (const [connectedDoor] of connections) {
        const connectedDoorConnections = map.get(connectedDoor);
        if (connectedDoorConnections) {
            connectedDoorConnections.delete(doorLabel);
        }
    }
    map.delete(doorLabel);
};

export const joinDoors = (map: RoomMap, connections1: DoorConnections, connections2: DoorConnections) => {
    for (const [door1, distance1] of connections1.entries()) {
        for (const [door2, distance2] of connections2.entries()) {
            if (door1 === door2) continue; // No loops allowed

            const totalDistance = distance1 + distance2;
            const sourceDoorConnections = map.getOrInsertComputed(door1, () => new Map());
            const destinationDoorConnections = map.getOrInsertComputed(door2, () => new Map());

            const currentDistanceFromDoor1 = sourceDoorConnections.get(door2) ?? Infinity;
            const currentDistanceFromDoor2 = destinationDoorConnections.get(door1) ?? Infinity;

            if (currentDistanceFromDoor1 !== currentDistanceFromDoor2) {
                throw new Error(`Inconsistent distances between doors ${door1} and ${door2}`);
            }

            if (totalDistance >= currentDistanceFromDoor1) {
                // A shorter connection already exists between these doors
                continue;
            }

            sourceDoorConnections.set(door2, totalDistance);
            destinationDoorConnections.set(door1, totalDistance);
        }
    }
};

export const connectRooms = (room1: Room, room2: Room, align: "horizontal" | "vertical"): Room => {
    // Connects two rooms by updating their door connections based on the shared edge.
    // Horizontal alignment means the right doors of room1 connect to the left doors of room2.
    // Vertical alignment means the bottom doors of room1 connect to the top doors of room2.

    let translatedRoom2Map: RoomMap;

    let horizontalEdgeDoors = room1.horizontalEdgeDoors;
    let verticalEdgeDoors = room1.verticalEdgeDoors;

    if (align === "horizontal") {
        if (room1.verticalEdgeDoors !== room2.verticalEdgeDoors) {
            throw new Error("Vertical edges must have equal door counts for horizontally aligned rooms");
        }

        // Translate the doors of room2 by the horizontal shift (since it's being appended to the right of room1)
        translatedRoom2Map = translateRoomDoors(room2.map, { horizontalShift: horizontalEdgeDoors });

        // Increases the total horizontal edge doors to account for room2's doors.
        horizontalEdgeDoors += room2.horizontalEdgeDoors;
    } else {
        // align === "vertical"
        if (room1.horizontalEdgeDoors !== room2.horizontalEdgeDoors) {
            throw new Error("Horizontal edges must have equal door counts for vertically aligned rooms");
        }

        // Translate the doors of room2 by the vertical shift (since it's being appended to the bottom of room1)
        translatedRoom2Map = translateRoomDoors(room2.map, { verticalShift: verticalEdgeDoors });

        // Increases the total vertical edge doors to account for room2's doors.
        verticalEdgeDoors += room2.verticalEdgeDoors;
    }

    const map = mergeRoomMaps(room1.map, translatedRoom2Map, align);

    const [seam1, seam2] = align === "horizontal" ? ["r", "l"] : ["b", "t"];

    for (const [door1, connections1] of map.entries()) {
        if (!(door1.length >= 3 && door1[1] === "0")) {
            continue;
        }
        const edge = door1[0];
        const door2 = `${edge === seam1 ? seam2 : seam1}0${door1.slice(2)}` as DoorLabel;

        const connections2 = map.get(door2);

        if (connections2) {
            joinDoors(map, connections1, connections2);
        }

        // Remove both seam doors from the map
        removeDeadEndDoor(map, door1);
        removeDeadEndDoor(map, door2);
    }

    // Prune any remaining doors with no connections
    for (const [door, connections] of map.entries()) {
        if (connections.size === 0) {
            removeDeadEndDoor(map, door);
        }
    }

    return {
        map,
        horizontalEdgeDoors,
        verticalEdgeDoors,
    };
};

export const constructRecursiveRoomRow = (rooms: Rooms, roomLine: GridLine, targetLayer: number) => {
    const [first, ...rest] = Array.from(roomLine).map((roomLabel) => {
        const room = rooms.get(roomLabel);
        if (!room) {
            throw new Error(`Room with name ${roomLabel} not found`);
        }
        const layer = room.layers.at(targetLayer - 1);
        if (!layer) {
            throw new Error(`Layer ${targetLayer - 1} not found for room ${roomLabel}`);
        }
        return layer;
    });

    return rest.reduce((acc, cell) => {
        return connectRooms(acc, cell, "horizontal");
    }, first);
};

export const buildRecursiveRoom = (rooms: Rooms, name: RoomLabel, targetLayer: number) => {
    const room = rooms.get(name);
    if (!room) {
        throw new Error(`Room with name ${name} not found`);
    }

    const { recursive } = room;
    const [first, ...rest] = Array.from(recursive, (roomLine) =>
        constructRecursiveRoomRow(rooms, roomLine, targetLayer),
    );

    room.layers[targetLayer] = rest.reduce((acc, row) => {
        return connectRooms(acc, row, "vertical");
    }, first);
};

export const buildLayers = (rooms: Rooms, depth: number) => {
    for (let targetLayer = 1; targetLayer <= depth; targetLayer++) {
        for (const name of rooms.keys()) {
            buildRecursiveRoom(rooms, name, targetLayer);
        }
    }
    return rooms;
};

export const shortestConnectionToEdge = (connections: DoorConnections, targetEdge: "t" | "b" | "l" | "r") => {
    let shortest = Infinity;
    for (const [doorLabel, distance] of connections.entries()) {
        if (doorLabel.startsWith(targetEdge)) {
            if (distance < shortest) {
                shortest = distance;
            }
        }
    }
    return shortest;
};

export const shortestStepsFromEdgeToEdge = (
    map: RoomMap,
    startEdge: "t" | "b" | "l" | "r",
    endEdge: "t" | "b" | "l" | "r",
) => {
    let shortest = Infinity;
    for (const [doorLabel, connections] of map.entries()) {
        if (doorLabel.startsWith(startEdge)) {
            const distance = shortestConnectionToEdge(connections, endEdge);
            if (distance < shortest) {
                shortest = distance;
            }
        }
    }
    return shortest - 1;
};
