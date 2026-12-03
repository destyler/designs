/** Preserve the native packager's declarations for NodeNext consumers too.
 * TypeScript resolves a `.svelte` import as `.d.svelte.ts` under NodeNext. */
import { copyFile, glob } from "node:fs/promises"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
const dist = fileURLToPath(new URL("../packages/svelte/dist/", import.meta.url))
for await (const file of glob("**/*.svelte.d.ts", { cwd: dist })) {
  await copyFile(
    join(dist, file),
    join(dist, file.replace(/\.svelte\.d\.ts$/, ".d.svelte.ts")),
  )
}
