import { execFileSync } from "node:child_process"
import { readFile, readdir, writeFile, mkdir } from "node:fs/promises"
const paths = execFileSync(
  "npm",
  ["ls", "--omit=dev", "--all", "--parseable"],
  { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
)
  .trim()
  .split("\n")
  .slice(1)
let text =
  "THIRD-PARTY NOTICES\n\nshadcn/ui\nSource: https://github.com/shadcn-ui/ui/tree/4aaea19d9cff3e0908e12a8c1d504b8c5ec34610\n\n" +
  (await readFile("packages/presets/shadcn/SHADCN-NOTICE.md", "utf8")) +
  "\n\nElement Plus\nSource: https://github.com/element-plus/element-plus/tree/2.14.9\n\n" +
  (await readFile(
    "packages/presets/element-plus/ELEMENT-PLUS-NOTICE.md",
    "utf8",
  ))
text +=
  "\n\nLiquid Glass UI (adapted optics and spring)\nSource: https://github.com/bilalgursen/liquid-glass/tree/eb79ea775ff7f099145a2731c4468dc756337fbf\n\n" +
  (await readFile(
    "packages/plugins/liquid-glass/LICENSE.upstream-liquid-glass",
    "utf8",
  )) +
  "\n\nGlisse (bezel model)\nSource: https://github.com/0kzh/glisse\n\n" +
  (await readFile(
    "packages/plugins/liquid-glass/LICENSE.upstream-glisse",
    "utf8",
  ))
for (const path of [...new Set(paths)].sort()) {
  const pkg = JSON.parse(await readFile(path + "/package.json", "utf8"))
  if (pkg.name === "@destyler-ui/liquid-glass") continue // Included above with source attribution.
  const licenses = (await readdir(path)).filter((name) =>
    /^(license|licence|copying)(\..*)?$/i.test(name),
  )
  text += `\n\n========================================\n${pkg.name}@${pkg.version} (${pkg.license || "see package"})\n`
  for (const license of licenses)
    text += "\n" + (await readFile(path + "/" + license, "utf8"))
}
await mkdir("artifacts/storybook-style", { recursive: true })
await writeFile("artifacts/storybook-style/THIRD_PARTY_NOTICES.txt", text)
console.log("Prepared upstream and runtime dependency license notices.")
