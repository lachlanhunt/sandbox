export const addAllToSet = <T>(set: Set<T>, values: Iterable<T>) => {
    for (const value of values) {
        set.add(value);
    }
};
