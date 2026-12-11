/** Additional installed-package fixture, separate from the minimal quickstart. */
import {
  Tooltip,
  Clipboard,
  FloatingPanel,
  ColorPicker,
  NumberInput,
  Switch,
  Tour,
  Breadcrumbs,
} from "@destyler-ui/solid"
import { createSignal, Show } from "solid-js"
import { AvatarGroup } from "@destyler-ui/solid/avatar-group"

const people = [
  { id: "alice", alt: "Alice" },
  { id: "bob", alt: "Bob" },
  { id: "carol", alt: "Carol" },
]

export function SolidPackedInteractions() {
  const [color, setColor] = createSignal("#409EFF")
  const [outcome, setOutcome] = createSignal("")
  const [error, setError] = createSignal("Packed error")
  const [lastRef, setLastRef] = createSignal("")
  const [showBreadcrumb, setShowBreadcrumb] = createSignal(true)
  return (
    <section data-packed-solid>
      <Tooltip trigger="Packed hover help" text="Packed pointer tooltip" />
      <Tooltip trigger="Packed focus help" text="Packed keyboard tooltip" />
      <AvatarGroup items={people} max={1} showOverflowTooltip />
      <Clipboard label="Packed copy value" value="packed-solid-copy" />
      <FloatingPanel trigger="Packed open notes" title="Packed notes">
        Panel content
      </FloatingPanel>
      <ColorPicker
        label="Packed color"
        value={color()}
        onValueChange={setColor}
      />
      <output data-packed-color>{color()}</output>
      <Tour
        label="Packed tour"
        steps={[
          { id: "intro", title: "Packed introduction", description: "Welcome" },
        ]}
        onEnd={setOutcome}
      />
      <output data-packed-tour>{outcome()}</output>
      <NumberInput label="Packed quantity" defaultValue="4" error={error()} />
      <Switch label="Packed enabled" defaultChecked error={error()} />
      <button onClick={() => setError("")}>Clear packed errors</button>
      <Show when={showBreadcrumb()}>
        <Breadcrumbs
          items={[{ label: "Current" }]}
          rootRef={(element) => setLastRef(element?.tagName ?? "null")}
        />
      </Show>
      <output data-packed-ref>{lastRef()}</output>
      <button onClick={() => setShowBreadcrumb(false)}>
        Unmount packed breadcrumb
      </button>
    </section>
  )
}
