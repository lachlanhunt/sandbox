export const zip = (arr: string[]) => {
    const length = Math.max(...arr.map((a) => a.length));
    const result = [];
    for (let i = 0; i < length; i++) {
        const column = arr.map((a) => a[i] ?? "?");
        result.push(column);
    }
    return result;
};

export const getColumns = (barcode: string, columns: number) => {
    const groups = barcode.match(new RegExp(`.{1,${columns}}`, "g")) ?? []; // NOSONAR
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
