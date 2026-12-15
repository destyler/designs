import { validateAccessibleText } from "../../utils/accessible-text.js"
import type { FileUploadProps } from "./types.js"

export function fileUploadOptions({
  label,
  triggerLabel = "Choose files",
  accept,
  maxFiles = 1,
  maxFileSize = Infinity,
}: FileUploadProps) {
  validateAccessibleText(label, "FileUpload", "label")
  validateAccessibleText(triggerLabel, "FileUpload", "triggerLabel")
  if (!Number.isSafeInteger(maxFiles) || maxFiles < 1) {
    throw new Error("Ready FileUpload: maxFiles must be a positive integer.")
  }
  if (
    maxFileSize !== Infinity &&
    (!Number.isSafeInteger(maxFileSize) || maxFileSize < 0)
  ) {
    throw new Error(
      "Ready FileUpload: maxFileSize must be a nonnegative integer in bytes.",
    )
  }
  return {
    triggerLabel,
    accept: typeof accept === "string" ? accept : accept?.join(","),
    maxFiles,
    maxFileSize,
  }
}

export const fileUploadTranslations = {
  deleteFile: (file: File) => `Remove ${file.name}`,
}

const rejectionMessages: Record<string, string> = {
  FILE_INVALID_TYPE: "unsupported file type",
  FILE_TOO_LARGE: "file is too large",
  FILE_TOO_SMALL: "file is too small",
  TOO_MANY_FILES: "too many files",
  FILE_EXISTS: "already selected",
}

export function fileUploadStatus(
  selected: number,
  rejections: readonly { file: File; errors: readonly string[] }[],
) {
  const count = selected
    ? `${selected} ${selected === 1 ? "file" : "files"} selected.`
    : "No files selected."
  const notices = rejections.map(
    ({ file, errors }) =>
      `${file.name}: ${errors.map((code) => rejectionMessages[code] ?? "file could not be selected").join(", ")}.`,
  )
  return [count, ...notices].join(" ")
}

/** Don't strand keyboard focus on a button that is about to be removed. */
export function returnFileUploadFocus(button: EventTarget | null) {
  if (
    !(button instanceof HTMLElement) ||
    button.ownerDocument.activeElement !== button
  )
    return
  button
    .closest(".rd-file-upload")
    ?.querySelector<HTMLButtonElement>('[data-part="trigger"]')
    ?.focus()
}

// Keep a row only for an explicitly configured visual exit. File selection
// and consumer callbacks are updated immediately by the primitive machine.
export type UploadRow = {
  id: number
  file: File
  exit?: { top: number; left: number; width: number; milliseconds: number }
}
type PendingExit = NonNullable<UploadRow["exit"]>

export function createUploadRows(onRows: (rows: UploadRow[]) => void) {
  let nextId = 0
  let rows: UploadRow[] = []
  const pending = new Map<number, PendingExit>()
  const timers = new Map<number, ReturnType<typeof setTimeout>>()
  function publish() {
    onRows([...rows])
  }
  function finish(id: number) {
    clearTimeout(timers.get(id))
    timers.delete(id)
    const next = rows.filter((row) => row.id !== id || !row.exit)
    if (next.length !== rows.length) {
      rows = next
      publish()
    }
  }
  return {
    captureExit(id: number, target: EventTarget | null) {
      if (!(target instanceof HTMLElement)) return
      const node = target.closest<HTMLElement>('[data-part="item"]')
      const root = node?.closest<HTMLElement>(".rd-file-upload")
      if (!node || !root) return
      // An unstyled consumer or a preset without this motion contract keeps
      // the original synchronous removal; reduced motion resolves to 0ms.
      const css = node.ownerDocument.defaultView?.getComputedStyle(node)
      const milliseconds = Number(
        css?.getPropertyValue("--rd-file-upload-exit-ms").trim(),
      )
      if (
        !Number.isFinite(milliseconds) ||
        milliseconds <= 0 ||
        milliseconds > 10000
      )
        return
      const rect = node.getBoundingClientRect()
      const boundary = root.getBoundingClientRect()
      pending.set(id, {
        top: rect.top - boundary.top,
        left: rect.left - boundary.left,
        width: rect.width,
        milliseconds,
      })
    },
    sync(files: readonly File[]) {
      const next: UploadRow[] = []
      for (const row of rows) {
        if (row.exit || files.includes(row.file)) {
          next.push(row)
          continue
        }
        const exit = pending.get(row.id)
        if (exit) {
          next.push({
            ...row,
            exit,
          })
          timers.set(
            row.id,
            setTimeout(() => finish(row.id), exit.milliseconds + 100),
          )
        }
      }
      pending.clear()
      for (const file of files) {
        if (!next.some((row) => !row.exit && row.file === file)) {
          next.push({ id: ++nextId, file })
        }
      }
      rows = next
      publish()
    },
    animationEnd(
      id: number,
      event: Pick<AnimationEvent, "target" | "currentTarget" | "elapsedTime">,
    ) {
      const exit = rows.find((row) => row.id === id)?.exit
      if (
        exit &&
        event.target === event.currentTarget &&
        event.elapsedTime * 1000 + 16 >= exit.milliseconds
      ) {
        finish(id)
      }
    },
    dispose() {
      for (const timer of timers.values()) clearTimeout(timer)
      timers.clear()
      pending.clear()
    },
  }
}
