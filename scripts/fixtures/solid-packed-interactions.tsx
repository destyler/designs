/** Additional installed-package fixture, separate from the minimal quickstart. */
import { Tooltip, Clipboard, FloatingPanel } from "@destyler-ui/solid"
import { AvatarGroup } from "@destyler-ui/solid/avatar-group"

const people = [
  { id: "alice", alt: "Alice" },
  { id: "bob", alt: "Bob" },
  { id: "carol", alt: "Carol" },
]

export function SolidPackedInteractions() {
  return (
    <section data-packed-solid>
      <Tooltip trigger="Packed hover help" text="Packed pointer tooltip" />
      <Tooltip trigger="Packed focus help" text="Packed keyboard tooltip" />
      <AvatarGroup items={people} max={1} showOverflowTooltip />
      <Clipboard label="Packed copy value" value="packed-solid-copy" />
      <FloatingPanel trigger="Packed open notes" title="Packed notes">
        Panel content
      </FloatingPanel>
    </section>
  )
}
