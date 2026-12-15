// Opt-in App Router contract. Install actual archives in a fresh independent
// app. No node_modules mutation; optional local date archive tests unreleased
// Core fixes without claiming registry availability.
import assert from "node:assert/strict"
import { spawn, execFileSync } from "node:child_process"
import { createHash } from "node:crypto"
import { mkdtemp, mkdir, readFile, writeFile } from "node:fs/promises"
import { createServer } from "node:net"
import { resolve, join } from "node:path"
import { chromium } from "playwright"

const args = process.argv.slice(2)
const ui = args.includes("--ui")
const packageName = ui ? "@destyler-ui/react" : "@destyler/ready-prototype"
const entry = ui ? packageName : packageName + "/react"
const theme = ui ? "./destyler.generated.css" : packageName + "/theme.css"
const ready = args[0] && resolve(args[0])
const dateIndex = args.indexOf("--date-archive")
const date =
  dateIndex >= 0 && args[dateIndex + 1]
    ? resolve(args[dateIndex + 1])
    : undefined
assert.ok(
  ready,
  "Usage: node scripts/verify-ready-next-consumer.ts <Ready tarball> [--date-archive <Core date tarball>] [--offline]",
)
if (dateIndex >= 0) assert.ok(date, "--date-archive requires a local tarball")
const directory = await mkdtemp("/tmp/ready-next-verified-")
console.log("Next consumer evidence:", directory)
const manifest = {
  private: true,
  type: "module",
  scripts: { build: "next build", start: "next start" },
  dependencies: {
    next: "16.4.6",
    react: "19.2.0",
    "react-dom": "19.2.0",
    "@destyler-kit/react": "0.0.12",
    [packageName]: "file:" + ready,
    ...(date ? { "@destyler/date": "file:" + date } : {}),
  },
}
await mkdir(join(directory, "app"))
if (ui) {
  const { createSystem } = await import("../packages/system/dist/index.js")
  const { presetShadcn } =
    await import("../packages/presets/shadcn/dist/index.js")
  await writeFile(
    join(directory, "app/destyler.generated.css"),
    createSystem({ presets: [presetShadcn()] }).generateCSS(),
  )
}
await writeFile(
  join(directory, "package.json"),
  JSON.stringify(manifest, null, 2),
)
await writeFile(
  join(directory, "app/layout.jsx"),
  `import '${theme}'
export default function RootLayout({children}){return <html lang="en"><body><main data-rd-theme="default">{children}</main></body></html>}`,
)
await writeFile(
  join(directory, "app/page.jsx"),
  `import {Select} from '${ui ? packageName + "/select" : entry}'
import Client from './client'
export default function Page(){return <><h1>Ready App Router</h1><Select label="Server plan" options={[{label:'Starter',value:'starter'},{label:'Studio',value:'studio'}]} defaultValue="studio"/><Client/></>}`,
)
await writeFile(
  join(directory, "app/client.jsx"),
  `'use client'
import {useState} from 'react'
import {Checkbox,Select,Dialog,Calendar} from '${entry}'
export default function Client(){const [current,setCurrent]=useState('studio');const [date,setDate]=useState('2026-12-01');return <><Checkbox label="Email me" defaultChecked/><Select label="Client plan" options={[{label:'Starter',value:'starter'},{label:'Studio',value:'studio'}]} value={current} onValueChange={setCurrent}/><output>{current}</output><Dialog title="About" trigger="Explain"/><Calendar label="Select a date" value={date} onValueChange={setDate}/><span data-calendar-result>{date}</span></>}`,
)
const env = { ...process.env, NEXT_TELEMETRY_DISABLED: "1", NODE_PATH: "" }
const run = async (command, argv, log) => {
  try {
    const output = execFileSync(command, argv, {
      cwd: directory,
      env,
      encoding: "utf8",
      timeout: 180000,
      maxBuffer: 16 * 1024 * 1024,
      stdio: ["ignore", "pipe", "pipe"],
    })
    await writeFile(join(directory, log), output)
  } catch (error) {
    await writeFile(
      join(directory, log),
      String(error.stdout ?? "") + "\n" + String(error.stderr ?? ""),
    )
    throw error
  }
}
await run(
  "npm",
  [
    "install",
    "--ignore-scripts",
    "--no-audit",
    "--no-fund",
    "--fetch-retries=0",
    "--fetch-timeout=30000",
    ...(args.includes("--offline") ? ["--offline"] : []),
  ],
  "install.log",
)
const lock = JSON.parse(
  await readFile(join(directory, "package-lock.json"), "utf8"),
)
for (const [name, archive] of [
  [packageName, ready],
  ["@destyler/date", date],
]) {
  if (!archive) continue
  const entries = Object.entries(lock.packages).filter(([key]) =>
    key.endsWith("node_modules/" + name),
  )
  assert.equal(entries.length, 1, name + " must not be duplicated")
  const [, entry] = entries[0]
  assert.ok(entry.resolved.startsWith("file:"))
  assert.equal(
    entry.integrity,
    "sha512-" +
      createHash("sha512")
        .update(await readFile(archive))
        .digest("base64"),
  )
}
if (!date) {
  const ui = lock.packages["node_modules/@destyler-kit/react"]
  assert.equal(ui.version, "0.0.12")
  const core = Object.entries(lock.packages).filter(
    ([name]) =>
      /node_modules\/@destyler\//.test(name) &&
      !name.endsWith("/ready-prototype"),
  )
  assert.ok(core.length > 0)
  for (const [name, entry] of core) {
    assert.equal(entry.version, "0.3.10", name)
    assert.ok(entry.resolved.startsWith("https://registry.npmjs.org/"), name)
  }
  assert.ok(
    core.some(([name]) => name.endsWith("/calendar")) &&
      core.some(([name]) => name.endsWith("/date")),
  )
  console.log(
    "PASS registry dependency graph: Kit 0.0.12, " +
      core.length +
      " Core 0.3.10 packages",
  )
}
async function inspectBrowser(bundler) {
  const reservation = createServer()
  await new Promise((resolve, reject) =>
    reservation.listen(0, "127.0.0.1", resolve).once("error", reject),
  )
  const port = reservation.address().port
  await new Promise((resolve) => reservation.close(resolve))
  const url = "http://127.0.0.1:" + port
  const server = spawn(
    process.execPath,
    [
      "node_modules/next/dist/bin/next",
      "start",
      "-H",
      "127.0.0.1",
      "-p",
      String(port),
    ],
    { cwd: directory, env, stdio: ["ignore", "pipe", "pipe"] },
  )
  let serverLog = ""
  server.stdout.on("data", (data) => (serverLog += data))
  server.stderr.on("data", (data) => (serverLog += data))
  let browser
  try {
    let ready = false
    for (let tries = 0; tries < 80; tries++) {
      try {
        if ((await fetch(url, { signal: AbortSignal.timeout(1000) })).ok) {
          ready = true
          break
        }
      } catch {}
      await new Promise((r) => setTimeout(r, 150))
    }
    assert.ok(ready, "Next production server failed to start")
    browser = await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH,
      args: ["--no-sandbox"],
    })
    const page = await browser.newPage({
      viewport: { width: 360, height: 740 },
    })
    const errors = []
    page.on("pageerror", (error) => errors.push(error.message))
    await page.goto(url)
    const triggers = page.locator('[data-scope="select"][data-part="trigger"]')
    await triggers.nth(1).waitFor()
    assert.equal(await triggers.count(), 2)
    for (const i of [0, 1]) {
      assert.match(await triggers.nth(i).textContent(), /Studio/)
      await triggers.nth(i).click()
      await page.getByRole("option", { name: "Starter" }).click()
      await page.waitForFunction(
        (i) =>
          document
            .querySelectorAll('[data-scope="select"][data-part="trigger"]')
            [i]?.textContent.includes("Starter"),
        i,
      )
    }
    assert.equal(await page.locator("output").textContent(), "starter")
    await page.getByRole("button", { name: "Explain" }).click()
    const dialog = page.getByRole("dialog", { name: "About" })
    await dialog.waitFor()
    await dialog.locator(":focus").waitFor()
    await page.waitForTimeout(100)
    await page.keyboard.press("Escape")
    await dialog.waitFor({ state: "hidden" })
    assert.ok(
      await page
        .locator("main")
        .evaluate((e) =>
          getComputedStyle(e).getPropertyValue("--rd-accent").trim(),
        ),
    )
    await page
      .locator('[data-scope="calendar"][data-part="table-cell-trigger"]')
      .filter({ hasText: /^15$/ })
      .click()
    await page.waitForFunction(
      () =>
        document.querySelector("[data-calendar-result]")?.textContent ===
        "2026-12-15",
    )
    assert.match(
      await page.locator(".rd-calendar-month").textContent(),
      /December 2026/,
    )
    await page
      .locator('[data-scope="calendar"][data-part="next-trigger"]')
      .click()
    await page.waitForFunction(() =>
      document
        .querySelector(".rd-calendar-month")
        ?.textContent.includes("January 2027"),
    )
    assert.deepEqual(errors, [])
    console.log(
      "PASS " +
        bundler +
        ": server-page and client-controlled Select, dialog, theme CSS, inline Calendar, no page errors",
    )
  } finally {
    await browser?.close()
    server.kill("SIGTERM")
    await writeFile(join(directory, "server-" + bundler + ".log"), serverLog)
  }
}
for (const bundler of ["turbopack", "webpack"]) {
  await run(
    process.execPath,
    [
      "node_modules/next/dist/bin/next",
      "build",
      ...(bundler === "webpack" ? ["--webpack"] : []),
    ],
    "build-" + bundler + ".log",
  )
  await inspectBrowser(bundler)
}
console.log(
  date
    ? "PASS private Core-archive integration; published dependency must still be verified after release"
    : "PASS registry Core dependency integration",
)
