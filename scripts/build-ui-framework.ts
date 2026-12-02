// Build one self-contained, compiler-native framework archive. The source stays shared.
import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import {
  cp,
  mkdir,
  readFile,
  readdir,
  rm,
  writeFile,
  stat,
  symlink,
} from "node:fs/promises"
import { join, dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import ts from "typescript"
const root = fileURLToPath(new URL("../", import.meta.url))
const packageRoot = join(root, "artifacts/ready-source")
interface BuildFrameworkOptions {
  framework: string
  evidence: string
  staging: string
  sveltePackager?: string
  publicName?: boolean
}
interface Replacement {
  start: number
  end: number
  text: string
}
export async function buildFrameworkPackage({
  framework,
  evidence,
  staging,
  sveltePackager,
  publicName = false,
}: BuildFrameworkOptions) {
  assert.ok(["react", "vue", "solid", "svelte"].includes(framework))
  await mkdir(staging, { recursive: true })
  const run = (command: string, args: string[], cwd = root) =>
    execFileSync(command, args, {
      cwd,
      encoding: "utf8",
      timeout: 180000,
      maxBuffer: 16 * 1024 * 1024,
      env: { ...process.env, NODE_PATH: "" },
    })
  const tsc = join(root, "node_modules/typescript/bin/tsc")
  const original = JSON.parse(
    await readFile(join(packageRoot, "package.json"), "utf8"),
  )
  const runtime = framework === "solid" ? "solid-js" : framework
  const entry =
    "dist/" + framework + "/index." + (framework === "solid" ? "jsx" : "js")
  const entryConditions =
    framework === "solid"
      ? { solid: "./" + entry, default: "./" + entry }
      : framework === "svelte"
        ? { svelte: "./" + entry, default: "./" + entry }
        : { import: "./" + entry }
  const manifest = publicName
    ? JSON.parse(
        await readFile(
          join(root, "packages", framework, "package.json"),
          "utf8",
        ),
      )
    : {
        ...original,
        description: "Private " + framework + " distribution experiment",
        files: ["dist", "*.css", "themes", "README.md", "THEMING.md"],
        exports: {
          [publicName ? "." : "./" + framework]: {
            types: "./dist/" + framework + "/index.d.ts",
            ...entryConditions,
          },
          "./types": { types: "./dist/types.d.ts", import: "./dist/types.js" },
          "./theme.css": "./theme.css",
          "./themes/shadcn.css": "./themes/shadcn.css",
          "./package.json": "./package.json",
        },
        peerDependencies: Object.fromEntries(
          Object.entries(original.peerDependencies).filter(([name]) =>
            [
              "@destyler-kit/" + framework,
              runtime,
              ...(framework === "react" ? ["react-dom"] : []),
            ].includes(name),
          ),
        ),
      }
  delete manifest.peerDependenciesMeta
  assert.equal(manifest.private, true)
  await writeFile(
    join(staging, "package.json"),
    JSON.stringify(manifest, null, 2),
  )

  if (framework === "react" || framework === "solid")
    await writeFile(
      join(evidence, "compile.log"),
      run(process.execPath, [
        tsc,
        "--target",
        "ES2022",
        "--lib",
        "ES2022,DOM,DOM.Iterable",
        "--module",
        "ESNext",
        "--moduleResolution",
        "Bundler",
        "--jsx",
        framework === "react" ? "react-jsx" : "preserve",
        ...(framework === "solid" ? ["--jsxImportSource", "solid-js"] : []),
        "--strict",
        "--skipLibCheck",
        "--esModuleInterop",
        "--declaration",
        "--noEmitOnError",
        "--rootDir",
        packageRoot,
        "--outDir",
        join(staging, "dist"),
        join(packageRoot, framework + "/index.tsx"),
        join(packageRoot, "types.ts"),
      ]),
    )
  else if (framework === "vue") {
    const config = {
      compilerOptions: {
        target: "ES2022",
        lib: ["ES2022", "DOM", "DOM.Iterable"],
        module: "ESNext",
        moduleResolution: "Bundler",
        strict: true,
        skipLibCheck: true,
        declaration: true,
        emitDeclarationOnly: true,
        noEmitOnError: true,
        rootDir: packageRoot,
        outDir: join(staging, "dist"),
      },
      files: [join(packageRoot, "vue/index.ts"), join(packageRoot, "types.ts")],
    }
    const configPath = join(evidence, "tsconfig.vue.json")
    await writeFile(configPath, JSON.stringify(config))
    await writeFile(
      join(evidence, "compile.log"),
      run(process.execPath, [
        join(root, "node_modules/vue-tsc/bin/vue-tsc.js"),
        "-p",
        configPath,
      ]),
    )
    const { build } = await import("vite"),
      vue = (await import("@vitejs/plugin-vue")).default
    await build({
      configFile: false,
      plugins: [vue()],
      build: {
        outDir: join(staging, "dist"),
        emptyOutDir: false,
        minify: false,
        lib: {
          entry: {
            "vue/index": join(packageRoot, "vue/index.ts"),
            types: join(packageRoot, "types.ts"),
          },
          formats: ["es"],
        },
        rollupOptions: {
          external: (id) => id === "vue" || id.startsWith("@destyler-kit/vue"),
          output: {
            preserveModules: true,
            preserveModulesRoot: packageRoot,
            entryFileNames: "[name].js",
          },
        },
      },
    })
  } else {
    const packager = resolve(
      sveltePackager ?? root,
      "node_modules/@sveltejs/package",
    )
    const version = JSON.parse(
      await readFile(join(packager, "package.json"), "utf8"),
    ).version
    assert.equal(version, "2.5.8")
    const src = join(evidence, "src")
    await mkdir(src)
    for (const name of await readdir(packageRoot))
      if (name.endsWith(".ts") || name === "svelte")
        await cp(join(packageRoot, name), join(src, name), { recursive: true })
    await symlink(
      join(root, "node_modules"),
      join(evidence, "node_modules"),
      "dir",
    )
    await writeFile(
      join(evidence, "package.json"),
      JSON.stringify(manifest, null, 2),
    )
    const configPath = join(evidence, "tsconfig.json")
    await writeFile(
      configPath,
      JSON.stringify({
        compilerOptions: {
          target: "ES2022",
          module: "ESNext",
          moduleResolution: "Bundler",
          strict: true,
          skipLibCheck: true,
          allowJs: true,
          isolatedModules: true,
          lib: ["ES2022", "DOM", "DOM.Iterable"],
        },
        include: ["src/**/*"],
      }),
    )
    await writeFile(
      join(evidence, "compile.log"),
      run(
        process.execPath,
        [
          join(packager, "svelte-package.js"),
          "-i",
          "src",
          "-o",
          "package/dist",
          "--tsconfig",
          "tsconfig.json",
        ],
        evidence,
      ),
    )
    await rm(join(evidence, "node_modules")) // Never allow the consumer to fall back to repository dependencies.
  }

  // The source uses bundler-style extensionless paths. Rewrite only emitted
  // module specifiers to real ESM files, including declaration import types.
  async function exists(file: string) {
    try {
      return (await stat(file)).isFile()
    } catch {
      return false
    }
  }
  async function rewriteCode(
    code: string,
    file: string,
    offset = 0,
  ): Promise<Replacement[]> {
    const source = ts.createSourceFile(
      file.endsWith(".svelte") ? "script.ts" : file,
      code,
      ts.ScriptTarget.Latest,
      true,
    )
    const replacements: Replacement[] = []
    const visit = (node: ts.Node) => {
      if (ts.isStringLiteral(node) && node.text.startsWith(".")) {
        const parent = node.parent
        const isModule =
          ((ts.isImportDeclaration(parent) || ts.isExportDeclaration(parent)) &&
            parent.moduleSpecifier === node) ||
          (ts.isLiteralTypeNode(parent) &&
            ts.isImportTypeNode(parent.parent)) ||
          (ts.isCallExpression(parent) &&
            parent.expression.kind === ts.SyntaxKind.ImportKeyword)
        if (isModule)
          replacements.push({
            start: node.getStart(source) + 1 + offset,
            end: node.getEnd() - 1 + offset,
            text: node.text,
          })
      }
      ts.forEachChild(node, visit)
    }
    visit(source)
    for (const item of replacements) {
      const base = resolve(dirname(file), item.text)
      if (item.text.endsWith(".svelte"))
        assert.ok(await exists(base), item.text)
      else if (!/\.(js|jsx)$/.test(item.text)) {
        if (file.endsWith(".d.ts")) {
          assert.ok(await exists(base + ".d.ts"), item.text)
          item.text += ".js"
        } else if (await exists(base + ".js")) item.text += ".js"
        else if (await exists(base + ".jsx")) item.text += ".jsx"
        else
          throw Error("Unresolved relative specifier " + file + " " + item.text)
      }
    }
    return replacements
  }
  async function rewrite(directory: string): Promise<void> {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const file = join(directory, entry.name)
      if (entry.isDirectory()) {
        await rewrite(file)
        continue
      }
      if (!/\.(js|jsx|d\.ts|svelte)$/.test(file)) continue
      const code = await readFile(file, "utf8")
      const replacements = file.endsWith(".svelte")
        ? (
            await Promise.all(
              [...code.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(
                (match) =>
                  rewriteCode(
                    match[1],
                    file,
                    match.index + match[0].indexOf(">") + 1,
                  ),
              ),
            )
          ).flat()
        : await rewriteCode(code, file)
      let output = code
      for (const item of replacements.sort((a, b) => b.start - a.start)) {
        output =
          output.slice(0, item.start) + item.text + output.slice(item.end)
      }
      await writeFile(file, output)
      if (file.endsWith(".svelte.d.ts"))
        await writeFile(
          file.replace(/\.svelte\.d\.ts$/, ".d.svelte.ts"),
          output,
        )
    }
  }
  await rewrite(join(staging, "dist"))
  const stylesRoot = publicName ? join(staging, "dist") : staging
  for (const name of await readdir(packageRoot))
    if (
      name.endsWith(".css") ||
      ["README.md", "THEMING.md", "themes"].includes(name)
    )
      await cp(join(packageRoot, name), join(stylesRoot, name), {
        recursive: true,
      })
  return { manifest, entry }
}
