# Advent of Code 2026 Challenges

[Advent of Code 2026](https://adventofcode.com/2026)

Run a day's solution with Node's built-in TypeScript support, piping in the puzzle input:

```sh
node src/day01/index.ts < src/day01/sample
node src/day01/index.ts < src/day01/input
```

Relative imports need the `.ts` extension, e.g. `import { readLines } from "../index.ts";`.

- `pnpm test` runs vitest in watch mode
- `pnpm typecheck` runs `tsc`
- `pnpm lint` runs ESLint (Prettier is applied through ESLint and on commit)
