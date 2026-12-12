/** Acknowledge the exact native fixture mount separately from the browser call.
 *
 * Awaiting the dynamic-import promise directly through page.evaluate sometimes
 * loses its execution context while Chromium is reusing a navigated page
 * (reproduced on a Svelte mount: no second navigation and the component was
 * actually mounted). Dispatch synchronously and observe a generation-specific
 * result instead. A rejected mount still fails; a real navigation cannot
 * satisfy this marker on the new document.
 */
import assert from "node:assert/strict"
import { randomUUID } from "node:crypto"
import type { Page } from "playwright"

type MountRequest = {
  framework: string
  family: string
  options?: Record<string, unknown>
}

export async function mountCatalogSample(page: Page, request: MountRequest) {
  const token = randomUUID()
  await page.evaluate(
    ({ token, framework, family, options }) => {
      const dataset = document.documentElement.dataset
      dataset.catalogMountToken = token
      dataset.catalogMountState = "pending"
      delete dataset.catalogMountError

      void Promise.resolve()
        .then(() =>
          Reflect.get(window, "mountSample")(framework, family, options ?? {}),
        )
        .then(
          () => {
            if (dataset.catalogMountToken === token)
              dataset.catalogMountState = "ready"
          },
          (error: unknown) => {
            if (dataset.catalogMountToken === token) {
              dataset.catalogMountError =
                error instanceof Error
                  ? (error.stack ?? error.message)
                  : String(error)
              dataset.catalogMountState = "error"
            }
          },
        )
    },
    { token, ...request },
  )
  const result = await page.waitForFunction((token) => {
    const dataset = document.documentElement.dataset
    if (
      dataset.catalogMountToken !== token ||
      dataset.catalogMountState === "pending"
    )
      return false
    return {
      state: dataset.catalogMountState,
      error: dataset.catalogMountError,
    }
  }, token)
  const { state, error } = (await result.jsonValue()) as {
    state?: string
    error?: string
  }
  await result.dispose()
  assert.equal(
    state,
    "ready",
    `${request.framework}/${request.family}: ${error ?? "mount did not complete"}`,
  )
}
