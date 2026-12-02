import { readFile, writeFile } from "node:fs/promises"
import { format } from "prettier"
import { readyRecipeContracts } from "../packages/shared/component-api.ts"

const target = new URL(
  "../packages/system/src/recipe-contract.generated.ts",
  import.meta.url,
)
const source = await format(
  "// Generated from packages/shared/component-api.ts. Run npm run generate:recipes.\nexport const readyRecipeContracts = " +
    JSON.stringify(readyRecipeContracts) +
    " as const\n",
  {
    parser: "typescript",
    semi: false,
    singleQuote: false,
    trailingComma: "all",
    tabWidth: 2,
    printWidth: 80,
  },
)
if (process.argv.includes("--write")) await writeFile(target, source)
else if ((await readFile(target, "utf8")) !== source)
  throw new Error("Recipe contract is stale: npm run generate:recipes")
