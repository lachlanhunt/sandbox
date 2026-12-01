// Usage: pnpm day <day> [file]
// Pipes src/day<day>/<file> (default "sample") into src/day<day>/index.ts.

import { spawn } from "node:child_process";
import { existsSync, openSync } from "node:fs";
import path from "node:path";

const [day, file = "sample"] = process.argv.slice(2);

if (!day) {
    console.error("Usage: pnpm day <day> [file]");
    process.exit(1);
}

const dayDir = path.join(import.meta.dirname, "..", "src", `day${day.padStart(2, "0")}`);
const script = path.join(dayDir, "index.ts");
const inputFile = path.join(dayDir, file);

for (const required of [script, inputFile]) {
    if (!existsSync(required)) {
        console.error(`Not found: ${path.relative(process.cwd(), required)}`);
        process.exit(1);
    }
}

const child = spawn(process.execPath, [script], { stdio: [openSync(inputFile, "r"), "inherit", "inherit"] });

child.on("exit", (code, signal) => {
    process.exitCode = code ?? (signal ? 1 : 0);
});
