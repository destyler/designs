import { execFileSync } from "node:child_process"
import { fileURLToPath } from "node:url"
import { presetPackages } from "./preset-packages.ts"
import { pluginPackages } from "./plugin-packages.ts"
const root = new URL("../", import.meta.url)
// System declarations and runtime must exist before a preset can generate assets.
for (const pkg of ["system", ...presetPackages(), ...pluginPackages()]) {
  execFileSync("npm", ["run", "build"], {
    cwd: fileURLToPath(new URL("packages/" + pkg + "/", root)),
    stdio: "inherit",
  })
}
