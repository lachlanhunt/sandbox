import { describe, expect, it } from "vitest";
import { mapRegions } from "../utils/grid-search.ts";
import type { Position } from "../utils/grid.ts";
import {
    buildLayers,
    buildRecursiveRoom,
    connectRooms,
    constructRecursiveRoomRow,
    copyDoorsWithPaddedSeam,
    type DoorLabel,
    findDoors,
    joinDoors,
    mergeRoomMaps,
    parseRoomName,
    parseRooms,
    removeDeadEndDoor,
    type Room,
    type RoomMap,
    type Rooms,
    shiftDoorLabel,
    shortestConnectionToEdge,
    shortestStepsFromEdgeToEdge,
    tracePaths,
    translateDoorLabel,
    translateRoomDoors,
    zeroPadDoorLabel,
} from "./day12.ts";

const sample = `Room "T":

92tt9
2929t
TTt2T
ttt29
99t9t

##.##
##..#
..#..
#...#
##.##


Room "t":

t9tt9
9t2tt
t9t9t
tt22t
9tt29

##.##
##..#
..#..
#..##
##.##


Room "9":

92229
ttt9t
t2ttt
t9t29
9tt9t

##.##
###.#
..#..
#.###
##.##


Room "2":

92299
222t2
222t2
9t222
29229

##.##
#..##
..#..
##..#
##.##
`.split("\n");

describe("Day 12", () => {
    it("parse rooms", () => {
        const rooms = parseRooms(sample);
        expect(rooms.size).toBe(4);

        expect(rooms.get("T")).toMatchObject({ recursive: sample.slice(2, 7), mundane: sample.slice(8, 13) });
        expect(rooms.get("t")).toMatchObject({ recursive: sample.slice(17, 22), mundane: sample.slice(23, 28) });
        expect(rooms.get("9")).toMatchObject({ recursive: sample.slice(32, 37), mundane: sample.slice(38, 43) });
        expect(rooms.get("2")).toMatchObject({ recursive: sample.slice(47, 52), mundane: sample.slice(53, 58) });
    });

    it("should start each room's layers with the traced paths of its mundane grid", () => {
        const rooms = parseRooms(sample);

        for (const room of rooms.values()) {
            expect(room.layers).toEqual([
                { map: tracePaths(room.mundane), horizontalEdgeDoors: 1, verticalEdgeDoors: 1 },
            ]);
        }
    });

    it("should throw an error for invalid room names", () => {
        expect(() => parseRoomName('Room ""')).toThrow(/Invalid room name line/);
    });

    it("should find the door in the middle of each edge", () => {
        const roomT = parseRooms(sample).get("T");
        expect(findDoors(roomT!.mundane)).toEqual([
            [0, 2], // Top
            [2, 4], // Right
            [4, 2], // Bottom
            [2, 0], // Left
        ]);
    });

    // tracePaths
    it("should trace the distances between every pair of doors in room T", () => {
        const roomT = parseRooms(sample).get("T");
        const distances = tracePaths(roomT!.mundane);

        expect(distances).toEqual(
            new Map([
                [
                    "t0",
                    new Map([
                        ["r0", 5],
                        ["b0", 7],
                        ["l0", 9],
                    ]),
                ],
                [
                    "r0",
                    new Map([
                        ["t0", 5],
                        ["b0", 5],
                        ["l0", 7],
                    ]),
                ],
                [
                    "b0",
                    new Map([
                        ["t0", 7],
                        ["r0", 5],
                        ["l0", 5],
                    ]),
                ],
                [
                    "l0",
                    new Map([
                        ["t0", 9],
                        ["r0", 7],
                        ["b0", 5],
                    ]),
                ],
            ]),
        );
    });

    it("should leave out every door in room 9, since each one is cut off from the others", () => {
        const room9 = parseRooms(sample).get("9");
        const distances = tracePaths(room9!.mundane);

        expect(distances).toEqual(new Map());
    });

    it("should keep doors in separate regions of room 2 apart", () => {
        const room2 = parseRooms(sample).get("2");
        const distances = tracePaths(room2!.mundane);

        expect(distances).toEqual(
            new Map([
                ["t0", new Map([["l0", 5]])],
                ["r0", new Map([["b0", 5]])],
                ["b0", new Map([["r0", 5]])],
                ["l0", new Map([["t0", 5]])],
            ]),
        );
    });
});

// Builds a room map from an object of door connections, which is easier to read than nested Map literals.
const roomMap = (doors: Record<string, Record<string, number>>): RoomMap =>
    new Map(
        Object.entries(doors).map(([door, connections]) => [
            door as DoorLabel,
            new Map(Object.entries(connections) as [DoorLabel, number][]),
        ]),
    );

// Builds a room from a list of paths, recording each path in both directions.
const room = (
    paths: [DoorLabel, DoorLabel, number][],
    horizontalEdgeDoors: number,
    verticalEdgeDoors: number,
): Room => {
    const map: RoomMap = new Map();
    for (const [door1, door2, distance] of paths) {
        map.getOrInsertComputed(door1, () => new Map()).set(door2, distance);
        map.getOrInsertComputed(door2, () => new Map()).set(door1, distance);
    }
    return { map, horizontalEdgeDoors, verticalEdgeDoors };
};

const roomFromSample = (name: string): Room => ({
    map: tracePaths(parseRooms(sample).get(name)!.mundane),
    horizontalEdgeDoors: 1,
    verticalEdgeDoors: 1,
});

const sharesInnerMaps = (result: RoomMap, ...sources: RoomMap[]) => {
    const sourceMaps = new Set(sources.flatMap((source) => [...source.values()]));
    return [...result.values()].some((connections) => sourceMaps.has(connections));
};

describe("shiftDoorLabel", () => {
    it("should add the offset to the door's index", () => {
        expect(shiftDoorLabel("t0", 3)).toBe("t3");
        expect(shiftDoorLabel("l2", 0)).toBe("l2");
    });

    it("should handle indices with more than one digit", () => {
        expect(shiftDoorLabel("b12", 3)).toBe("b15");
        expect(shiftDoorLabel("r9", 1)).toBe("r10");
    });
});

describe("translateDoorLabel", () => {
    it("should shift top and bottom doors by the horizontal shift", () => {
        expect(translateDoorLabel("t1", { horizontalShift: 4, verticalShift: 2 })).toBe("t5");
        expect(translateDoorLabel("b0", { horizontalShift: 4, verticalShift: 2 })).toBe("b4");
    });

    it("should shift left and right doors by the vertical shift", () => {
        expect(translateDoorLabel("l1", { horizontalShift: 4, verticalShift: 2 })).toBe("l3");
        expect(translateDoorLabel("r0", { horizontalShift: 4, verticalShift: 2 })).toBe("r2");
    });

    it("should leave doors unchanged when no shift is given", () => {
        expect(translateDoorLabel("t1", {})).toBe("t1");
        expect(translateDoorLabel("r1", { horizontalShift: 4 })).toBe("r1");
    });

    it("should throw for an unknown edge", () => {
        expect(() => translateDoorLabel("x0" as DoorLabel, {})).toThrow(/Unknown door direction/);
    });
});

describe("translateRoomDoors", () => {
    const map = roomMap({
        t0: { r0: 5, l0: 9 },
        r0: { t0: 5 },
        l0: { t0: 9 },
    });

    it("should translate both the doors and their connections", () => {
        expect(translateRoomDoors(map, { horizontalShift: 3 })).toEqual(
            roomMap({
                t3: { r0: 5, l0: 9 },
                r0: { t3: 5 },
                l0: { t3: 9 },
            }),
        );
        expect(translateRoomDoors(map, { verticalShift: 2 })).toEqual(
            roomMap({
                t0: { r2: 5, l2: 9 },
                r2: { t0: 5 },
                l2: { t0: 9 },
            }),
        );
    });

    it("should leave the original map unchanged", () => {
        translateRoomDoors(map, { horizontalShift: 3, verticalShift: 2 });
        expect(map).toEqual(
            roomMap({
                t0: { r0: 5, l0: 9 },
                r0: { t0: 5 },
                l0: { t0: 9 },
            }),
        );
    });
});

describe("zeroPadDoorLabel", () => {
    it("should add a single zero in front of the index", () => {
        expect(zeroPadDoorLabel("l0")).toBe("l00");
        expect(zeroPadDoorLabel("r10")).toBe("r010");
    });
});

describe("copyDoorsWithPaddedSeam", () => {
    const source = roomMap({
        l0: { r0: 5, t0: 3 },
        r0: { l0: 5 },
        t0: { l0: 3 },
    });

    it("should pad the seam edge's doors in both the doors and their connections", () => {
        const destination: RoomMap = new Map();
        copyDoorsWithPaddedSeam(source, destination, "r");

        expect(destination).toEqual(
            roomMap({
                l0: { r00: 5, t0: 3 },
                r00: { l0: 5 },
                t0: { l0: 3 },
            }),
        );
    });

    it("should add to the doors already in the destination", () => {
        const destination = roomMap({ b0: {} });
        copyDoorsWithPaddedSeam(source, destination, "l");

        expect([...destination.keys()]).toEqual(["b0", "l00", "r0", "t0"]);
    });

    it("should copy the connections rather than share them with the source", () => {
        const destination: RoomMap = new Map();
        copyDoorsWithPaddedSeam(source, destination, "t");

        expect(sharesInnerMaps(destination, source)).toBe(false);
    });
});

describe("mergeRoomMaps", () => {
    const map1 = roomMap({ l0: { r0: 5 }, r0: { l0: 5 }, t0: { b0: 2 }, b0: { t0: 2 } });
    const map2 = roomMap({ l0: { r0: 7 }, r0: { l0: 7 }, t0: { b0: 4 }, b0: { t0: 4 } });

    it("should pad room 1's right doors and room 2's left doors in a horizontal join", () => {
        const merged = mergeRoomMaps(map1, map2, "horizontal");

        expect(merged.get("l0")).toEqual(new Map([["r00", 5]]));
        expect(merged.get("r00")).toEqual(new Map([["l0", 5]]));
        expect(merged.get("l00")).toEqual(new Map([["r0", 7]]));
        expect(merged.get("r0")).toEqual(new Map([["l00", 7]]));
    });

    it("should pad room 1's bottom doors and room 2's top doors in a vertical join", () => {
        const merged = mergeRoomMaps(map1, map2, "vertical");

        expect(merged.get("t0")).toEqual(new Map([["b00", 2]]));
        expect(merged.get("b00")).toEqual(new Map([["t0", 2]]));
        expect(merged.get("t00")).toEqual(new Map([["b0", 4]]));
        expect(merged.get("b0")).toEqual(new Map([["t00", 4]]));
    });

    it("should not share any connections with either room", () => {
        expect(sharesInnerMaps(mergeRoomMaps(map1, map2, "horizontal"), map1, map2)).toBe(false);
        expect(sharesInnerMaps(mergeRoomMaps(map1, map2, "vertical"), map1, map2)).toBe(false);
    });
});

describe("removeDeadEndDoor", () => {
    it("should remove the door and every connection to it", () => {
        const map = roomMap({
            l0: { r00: 5, t0: 3 },
            r00: { l0: 5 },
            t0: { l0: 3 },
        });
        removeDeadEndDoor(map, "r00");

        expect(map).toEqual(
            roomMap({
                l0: { t0: 3 },
                t0: { l0: 3 },
            }),
        );
    });

    it("should do nothing for a door that isn't in the map", () => {
        const map = roomMap({ l0: { t0: 3 }, t0: { l0: 3 } });
        removeDeadEndDoor(map, "r00");

        expect(map).toEqual(roomMap({ l0: { t0: 3 }, t0: { l0: 3 } }));
    });
});

describe("joinDoors", () => {
    it("should connect each door on one side of the seam to each door on the other", () => {
        const map = roomMap({
            t0: { r00: 5 },
            b0: { r00: 2 },
            r00: { t0: 5, b0: 2 },
            l00: { t1: 4 },
            t1: { l00: 4 },
        });
        joinDoors(map, map.get("r00")!, map.get("l00")!);

        expect(map.get("t0")).toEqual(
            new Map([
                ["r00", 5],
                ["t1", 9],
            ]),
        );
        expect(map.get("b0")).toEqual(
            new Map([
                ["r00", 2],
                ["t1", 6],
            ]),
        );
        expect(map.get("t1")).toEqual(
            new Map([
                ["l00", 4],
                ["t0", 9],
                ["b0", 6],
            ]),
        );
    });

    it("should keep an existing connection that is shorter", () => {
        const map = roomMap({
            t0: { r00: 5, t1: 6 },
            r00: { t0: 5 },
            l00: { t1: 4 },
            t1: { l00: 4, t0: 6 },
        });
        joinDoors(map, map.get("r00")!, map.get("l00")!);

        expect(map.get("t0")?.get("t1")).toBe(6);
        expect(map.get("t1")?.get("t0")).toBe(6);
    });

    it("should replace an existing connection that is longer", () => {
        const map = roomMap({
            t0: { r00: 5, t1: 20 },
            r00: { t0: 5 },
            l00: { t1: 4 },
            t1: { l00: 4, t0: 20 },
        });
        joinDoors(map, map.get("r00")!, map.get("l00")!);

        expect(map.get("t0")?.get("t1")).toBe(9);
        expect(map.get("t1")?.get("t0")).toBe(9);
    });

    it("should not connect a door to itself when it reaches both sides of the seam", () => {
        const map = roomMap({
            t0: { r00: 5, l00: 4 },
            r00: { t0: 5 },
            l00: { t0: 4 },
        });
        joinDoors(map, map.get("r00")!, map.get("l00")!);

        expect(map.get("t0")?.has("t0")).toBe(false);
    });

    it("should throw when two doors record different distances to each other", () => {
        const map = roomMap({
            t0: { r00: 5, t1: 6 },
            r00: { t0: 5 },
            l00: { t1: 4 },
            t1: { l00: 4, t0: 7 },
        });

        expect(() => joinDoors(map, map.get("r00")!, map.get("l00")!)).toThrow(/Inconsistent distances/);
    });
});

describe("connectRooms", () => {
    it("should join sample rooms T and 2 side by side", () => {
        const joined = connectRooms(roomFromSample("T"), roomFromSample("2"), "horizontal");

        expect(joined).toEqual({
            map: roomMap({
                t0: { b0: 7, l0: 9, t1: 10 },
                b0: { t0: 7, l0: 5, t1: 10 },
                l0: { t0: 9, b0: 5, t1: 12 },
                t1: { t0: 10, b0: 10, l0: 12 },
                r0: { b1: 5 },
                b1: { r0: 5 },
            }),
            horizontalEdgeDoors: 2,
            verticalEdgeDoors: 1,
        });
    });

    it("should join sample room T above room 2", () => {
        const joined = connectRooms(roomFromSample("T"), roomFromSample("2"), "vertical");

        expect(joined).toEqual({
            map: roomMap({
                t0: { r0: 5, l0: 9, l1: 12 },
                r0: { t0: 5, l0: 7, l1: 10 },
                l0: { t0: 9, r0: 7, l1: 10 },
                l1: { t0: 12, r0: 10, l0: 10 },
                r1: { b0: 5 },
                b0: { r1: 5 },
            }),
            horizontalEdgeDoors: 1,
            verticalEdgeDoors: 2,
        });
    });

    it("should remove a seam door that has nothing on the other side", () => {
        const joined = connectRooms(roomFromSample("T"), roomFromSample("9"), "horizontal");

        expect(joined.map).toEqual(
            roomMap({
                t0: { b0: 7, l0: 9 },
                b0: { t0: 7, l0: 5 },
                l0: { t0: 9, b0: 5 },
            }),
        );
    });

    it("should find a path that crosses the seam three times", () => {
        const joined = connectRooms(
            room(
                [
                    ["t0", "r0", 5],
                    ["r1", "r2", 4],
                ],
                1,
                3,
            ),
            room(
                [
                    ["l0", "l1", 3],
                    ["l2", "b0", 6],
                ],
                1,
                3,
            ),
            "horizontal",
        );

        expect(joined).toEqual({
            map: roomMap({ t0: { b1: 18 }, b1: { t0: 18 } }),
            horizontalEdgeDoors: 2,
            verticalEdgeDoors: 3,
        });
    });

    it("should drop a door whose only path leads back to itself", () => {
        const joined = connectRooms(
            room(
                [
                    ["t0", "r0", 5],
                    ["t0", "r1", 5],
                ],
                1,
                2,
            ),
            room([["l0", "l1", 3]], 1, 2),
            "horizontal",
        );

        expect(joined.map).toEqual(new Map());
    });

    it("should not change either room", () => {
        const room1 = roomFromSample("T");
        const room2 = roomFromSample("2");
        connectRooms(room1, room2, "horizontal");

        expect(room1).toEqual(roomFromSample("T"));
        expect(room2).toEqual(roomFromSample("2"));
    });

    it("should throw when the edges being joined have different numbers of doors", () => {
        expect(() => connectRooms(room([], 1, 1), room([], 1, 2), "horizontal")).toThrow(/Vertical edges/);
        expect(() => connectRooms(room([], 1, 1), room([], 2, 1), "vertical")).toThrow(/Horizontal edges/);
    });
});

describe("constructRecursiveRoomRow", () => {
    it("should join two rooms, dropping the doors that lead into a dead end", () => {
        const rooms = parseRooms(sample);

        // Every door in room 9 is cut off, so only room T's doors away from the seam are left.
        expect(constructRecursiveRoomRow(rooms, "T9", 1)).toEqual({
            map: roomMap({
                t0: { b0: 7, l0: 9 },
                b0: { t0: 7, l0: 5 },
                l0: { t0: 9, b0: 5 },
            }),
            horizontalEdgeDoors: 2,
            verticalEdgeDoors: 1,
        });
    });

    it("should keep joining each room onto the end of the row", () => {
        const rooms = parseRooms(sample);

        expect(constructRecursiveRoomRow(rooms, "T2T", 1)).toEqual({
            map: roomMap({
                t0: { b0: 7, l0: 9, t1: 10 },
                b0: { t0: 7, l0: 5, t1: 10 },
                l0: { t0: 9, b0: 5, t1: 12 },
                t1: { t0: 10, b0: 10, l0: 12 },
                b1: { t2: 14, r0: 12, b2: 10 },
                t2: { r0: 5, b2: 7, b1: 14 },
                r0: { t2: 5, b2: 5, b1: 12 },
                b2: { t2: 7, r0: 5, b1: 10 },
            }),
            horizontalEdgeDoors: 3,
            verticalEdgeDoors: 1,
        });
    });

    it("should return a single room's previous layer unchanged", () => {
        const rooms = parseRooms(sample);

        expect(constructRecursiveRoomRow(rooms, "T", 1)).toEqual(rooms.get("T")?.layers[0]);
    });

    it("should throw for a room that doesn't exist", () => {
        const rooms = parseRooms(sample);

        expect(() => constructRecursiveRoomRow(rooms, "TX", 1)).toThrow(/Room with name X not found/);
    });

    it("should throw when the rooms haven't been built up to the previous layer", () => {
        const rooms = parseRooms(sample);

        expect(() => constructRecursiveRoomRow(rooms, "T2", 2)).toThrow(/not found for room T/);
    });
});

// Brute-force check for layer 1: expands a room's recursive grid into the full grid of mundane cells,
// then runs a search from each outer door across the whole grid.
const traceExpandedRoom = (rooms: Rooms, name: string): RoomMap => {
    const recursive = rooms.get(name)!.recursive;
    const size = rooms.get(name)!.mundane.length;
    const middle = Math.floor(size / 2);
    const expandedSize = recursive.length * size;

    const grid = Array.from(recursive).flatMap((roomLine) =>
        Array.from({ length: size }, (_, row) =>
            Array.from(roomLine, (roomLabel) => Array.from(rooms.get(roomLabel)!.mundane[row]).join("")).join(""),
        ),
    );

    const doors: [DoorLabel, Position][] = Array.from({ length: recursive.length }, (_, i): [DoorLabel, Position][] => [
        [`t${i}`, [0, i * size + middle]],
        [`r${i}`, [i * size + middle, expandedSize - 1]],
        [`b${i}`, [expandedSize - 1, i * size + middle]],
        [`l${i}`, [i * size + middle, 0]],
    ])
        .flat()
        .filter(([, [row, col]]) => grid[row][col] !== "#");

    const regionMaps = mapRegions(
        grid,
        doors.map(([, position]) => position),
    );

    const expected: RoomMap = new Map();
    doors.forEach(([from], i) => {
        const connections = new Map<DoorLabel, number>();
        doors.forEach(([to, [row, col]], j) => {
            const reached = regionMaps[i].get(row * expandedSize + col);
            if (i !== j && reached) connections.set(to, reached[1] + 1);
        });
        if (connections.size > 0) expected.set(from, connections);
    });
    return expected;
};

describe("buildRecursiveRoom", () => {
    it("should build room T's first layer as the single path across the middle of the sample", () => {
        const rooms = parseRooms(sample);
        for (const name of rooms.keys()) {
            buildRecursiveRoom(rooms, name, 1);
        }

        // 41 cells is the sample's 40 steps across the 25 by 25 grid.
        expect(rooms.get("T")?.layers[1]).toEqual({
            map: roomMap({ l2: { r2: 41 }, r2: { l2: 41 } }),
            horizontalEdgeDoors: 5,
            verticalEdgeDoors: 5,
        });
    });

    it("should match a search across the fully expanded grid for every sample room", () => {
        const rooms = parseRooms(sample);
        for (const name of rooms.keys()) {
            buildRecursiveRoom(rooms, name, 1);
        }

        for (const name of rooms.keys()) {
            expect(rooms.get(name)?.layers[1].map, `room ${name}`).toEqual(traceExpandedRoom(rooms, name));
        }
    });

    it("should leave the previous layer unchanged", () => {
        const rooms = parseRooms(sample);
        const before = structuredClone(rooms.get("T")?.layers[0]);
        buildRecursiveRoom(rooms, "T", 1);

        expect(rooms.get("T")?.layers[0]).toEqual(before);
    });

    it("should throw for a room that doesn't exist", () => {
        const rooms = parseRooms(sample);

        expect(() => buildRecursiveRoom(rooms, "X", 1)).toThrow(/Room with name X not found/);
    });

    it("should throw when the rooms haven't been built up to the previous layer", () => {
        const rooms = parseRooms(sample);

        expect(() => buildRecursiveRoom(rooms, "T", 2)).toThrow(/not found for room/);
    });
});

describe("buildLayers", () => {
    it("should build every room up to the given depth", () => {
        const rooms = buildLayers(parseRooms(sample), 3);

        for (const room of rooms.values()) {
            expect(room.layers.map(({ horizontalEdgeDoors }) => horizontalEdgeDoors)).toEqual([1, 5, 25, 125]);
        }
    });
});

describe("shortestConnectionToEdge", () => {
    const connections = new Map<DoorLabel, number>([
        ["t0", 5],
        ["r1", 3],
        ["r0", 7],
    ]);

    it("should find the shortest connection to a door on the given edge", () => {
        expect(shortestConnectionToEdge(connections, "r")).toBe(3);
        expect(shortestConnectionToEdge(connections, "t")).toBe(5);
    });

    it("should return Infinity when there are no connections to the given edge", () => {
        expect(shortestConnectionToEdge(connections, "b")).toBe(Infinity);
    });
});

describe("shortestStepsFromEdgeToEdge", () => {
    it("should find the fewest steps from any door on one edge to any door on the other", () => {
        const map = roomMap({
            l0: { r0: 10, r1: 8 },
            l1: { r0: 6, t0: 2 },
            t0: { l1: 2 },
            r0: { l0: 10, l1: 6 },
            r1: { l0: 8 },
        });

        // 6 cells from l1 to r0 is 5 steps.
        expect(shortestStepsFromEdgeToEdge(map, "l", "r")).toBe(5);
        expect(shortestStepsFromEdgeToEdge(map, "t", "l")).toBe(1);
    });

    it("should return Infinity when the edges aren't connected", () => {
        const room9 = buildLayers(parseRooms(sample), 1).get("9")!;

        expect(shortestStepsFromEdgeToEdge(room9.layers[1].map, "l", "r")).toBe(Infinity);
    });

    it("should find the sample's 40 steps with no recursive expansions", () => {
        const roomT = buildLayers(parseRooms(sample), 1).get("T")!;

        expect(shortestStepsFromEdgeToEdge(roomT.layers[1].map, "l", "r")).toBe(40);
    });

    it("should find the sample's 19472200 steps after eight recursive expansions", () => {
        const roomT = buildLayers(parseRooms(sample), 9).get("T")!;

        expect(shortestStepsFromEdgeToEdge(roomT.layers[9].map, "l", "r")).toBe(19472200);
    });
});
