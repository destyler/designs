import { useState } from "react"
import { Select } from "../../../packages/react/src/index"

export function App({ engine }: { engine: string }) {
  const [value, setValue] = useState("studio")
  const options = [
    { label: "Personal", value: "personal" },
    { label: "Studio", value: "studio" },
    { label: "Design team", value: "design" },
  ]
  return (
    <main
      style={{
        boxSizing: "border-box",
        maxWidth: 440,
        padding: 24,
        margin: "0 auto",
        fontFamily: "system-ui, sans-serif",
        color: "#172033",
      }}
    >
      <header style={{ marginBottom: 24 }}>
        <p
          style={{
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: ".08em",
            margin: 0,
          }}
        >
          {engine.toUpperCase()} · NATIVE ATOMIC STYLES
        </p>
        <h2 style={{ fontSize: 24, margin: "6px 0" }}>Choose your workspace</h2>
        <p style={{ fontSize: 14, margin: 0 }}>
          No visual preset. Each slot is styled directly by your CSS engine.
        </p>
      </header>
      <div style={{ display: "grid", gap: 20 }}>
        <Select
          label="Workspace"
          description="Controlled · size md"
          options={options}
          value={value}
          onValueChange={setValue}
        />
        <Select
          label="Compact workspace"
          description="Same recipe · size sm override"
          options={options}
          defaultValue="personal"
          size="sm"
        />
        <output data-atomic-value style={{ fontSize: 13, fontWeight: 600 }}>
          Selected: {value}
        </output>
      </div>
    </main>
  )
}
