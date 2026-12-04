export function* zip<T>(iterables: Iterable<T, void>[]) {
    const iterators = iterables.map((iterable) => iterable[Symbol.iterator]());
    if (iterators.length) {
        while (true) {
            const values = iterators.map((iterator) => iterator.next());
            if (!values.every((value): value is IteratorYieldResult<T> => !value.done)) return;
            yield values.map((value) => value.value);
        }
    }
}
