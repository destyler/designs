/**
 * Escape ownership for the Ready tooltip-like policies in one document.
 *
 * Window capture precedes native Kit document capture regardless of opening
 * order. Native Kit layers mark
 * each dismissable content node with --layer-index. Use that layer ownership
 * rather than listener order: an outside tooltip must not swallow a key meant
 * for an open modal, and a focused tooltip inside the top layer closes first.
 */
type Candidate = {
  trigger: HTMLElement
  visible: () => boolean
  focused: () => boolean
  active: () => boolean
  dismiss: () => void
  opened: number
}
type State = {
  entries: Set<Candidate>
  sequence: number
  listener: (event: KeyboardEvent) => void
  target: Window | Document
}

const documents = new WeakMap<Document, State>()

function activeLayer(doc: Document): HTMLElement | undefined {
  let top: HTMLElement | undefined
  let index = 0
  for (const node of doc.querySelectorAll<HTMLElement>(
    '[style*="--layer-index"]',
  )) {
    const layer = Number(node.style.getPropertyValue("--layer-index"))
    if (
      Number.isFinite(layer) &&
      layer >= index &&
      layer > 0 &&
      !node.hidden &&
      !node.inert
    ) {
      top = node
      index = layer
    }
  }
  if (top) return top

  // Native registration is deferred until the next frame. Do not let a
  // page-level tooltip take Escape during a newly opened modal's first frame.
  const overlays = Array.from(
    doc.querySelectorAll<HTMLElement>(
      '[data-scope="dialog"][data-part="content"][data-state="open"],[data-scope="popover"][data-part="content"][data-state="open"]',
    ),
  ).filter((node) => !node.hidden && !node.inert)
  return (
    overlays.reverse().find((node) => node.contains(doc.activeElement)) ??
    overlays.find((node) => node.getAttribute("aria-modal") === "true") ??
    overlays[0]
  )
}

function dismissCandidate(event: KeyboardEvent, doc: Document) {
  if (event.key !== "Escape" || event.isComposing || event.defaultPrevented)
    return
  const state = documents.get(doc)
  if (!state) return
  const layer = activeLayer(doc)
  const eligible = [...state.entries].filter(
    (entry) =>
      entry.visible() &&
      entry.trigger.isConnected &&
      (!layer || (layer.contains(entry.trigger) && entry.active())) &&
      !entry.trigger.closest('[inert],[aria-hidden="true"]'),
  )
  // Prefer the keyboard-focused trigger, then an actual hover/tap source,
  // then a still-visible grace-period tooltip. Recency breaks ties, not the
  // registration order of individual native/document key listeners.
  const priority = (entry: Candidate) =>
    entry.focused() && doc.activeElement === entry.trigger
      ? 2
      : entry.active()
        ? 1
        : 0
  const target = eligible.sort(
    (a, b) => priority(b) - priority(a) || b.opened - a.opened,
  )[0]
  if (!target) return
  event.preventDefault()
  event.stopPropagation()
  target.dismiss()
}

export function registerTooltipEscape(
  trigger: HTMLElement,
  policy: Omit<Candidate, "trigger" | "opened">,
) {
  const doc = trigger.ownerDocument
  let state = documents.get(doc)
  if (!state) {
    const listener = (event: KeyboardEvent) => dismissCandidate(event, doc)
    const target = doc.defaultView ?? doc
    state = { entries: new Set(), sequence: 0, listener, target }
    documents.set(doc, state)
    target.addEventListener("keydown", listener as EventListener, true)
  }
  const current = state
  const entry = { trigger, ...policy, opened: 0 }
  current.entries.add(entry)
  return {
    opened() {
      entry.opened = ++current.sequence
    },
    dispose() {
      current.entries.delete(entry)
      if (!current.entries.size) {
        current.target.removeEventListener(
          "keydown",
          current.listener as EventListener,
          true,
        )
        documents.delete(doc)
      }
    },
  }
}
