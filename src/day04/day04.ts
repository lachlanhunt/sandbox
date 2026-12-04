import { zip } from "../utils/zip.ts";

export const getColumns = (barcode: string, columns: number) => {
    const groups = barcode.match(new RegExp(`.{1,${columns}}`, "g")) ?? []; // NOSONAR
    groups[groups.length - 1] = groups.at(-1)!.padEnd(columns, "?");
    return zip(groups);
};

// A column is valid if it contains at most one unique character besides "?"
export const validateColumn = (column: string[]) => new Set(["?", ...column]).size <= 2;

export const calculateLength = (barcode: string) => {
    for (let k = 1; k <= barcode.length; k++) {
        const columns = getColumns(barcode, k);
        if (columns.every(validateColumn)) {
            return k;
        }
    }
    // This should never happen. k === barcode.length should always yield valid columns.
    throw new Error(`No valid length found for ${barcode}`);
};
