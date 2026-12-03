import { readdir } from "node:fs/promises"
import { spawnSync } from "node:child_process"
import { fileURLToPath } from "node:url"

async function check(directory: string): Promise<void> {
  for (const entry of await readdir(
    new URL(`../${directory}/`, import.meta.url),
    { withFileTypes: true },
  )) {
    const path = `${directory}/${entry.name}`
    if (
      entry.isDirectory() &&
      !["node_modules", "dist", "artifacts", "coverage"].includes(entry.name)
    )
      await check(path)
    else if (/\.(?:[cm]?js|[cm]?ts)$/.test(entry.name)) {
      const result = spawnSync(
        process.execPath,
        ["--check", fileURLToPath(new URL(`../${path}`, import.meta.url))],
        { stdio: "inherit" },
      )
      if (result.status !== 0) process.exit(result.status || 1)
    }
  }
}
for (const directory of ["scripts", "test"]) await check(directory)
console.log("TypeScript tooling syntax checks passed.")
