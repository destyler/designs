import { useRef, useState } from "react"
import * as Checkbox from "../../../packages/react/src/components/checkbox/namespace"
import * as Select from "../../../packages/react/src/components/select/namespace"
import * as Dialog from "../../../packages/react/src/components/dialog/namespace"
import * as Switch from "../../../packages/react/src/components/switch/namespace"
import * as RadioGroup from "../../../packages/react/src/components/radio-group/namespace"
import * as Slider from "../../../packages/react/src/components/slider/namespace"
import * as NumberInput from "../../../packages/react/src/components/number-input/namespace"
import * as Combobox from "../../../packages/react/src/components/combobox/namespace"
import { SelectTrigger } from "../../../packages/react/src/components/select/slots"
import { Select as InternalSelect } from "../../../packages/react/src/components/select"
import { Select as PublicSelect } from "@destyler-ui/react/select"
import { createListCollection, useSelect, useSlider } from "@destyler-kit/react"
import "@destyler-ui/preset-shadcn/styles.css"

const items = [
  { label: "Personal", value: "personal" },
  { label: "Studio", value: "studio" },
]
const collection = createListCollection({ items })

export default function App() {
  const [size, setSize] = useState<"sm" | "lg">("sm")
  const [value, setValue] = useState(["studio"])
  const [workspace, setWorkspace] = useState("studio")
  const trigger = useRef<HTMLButtonElement>(null)
  const api = useSelect({ collection, defaultValue: ["studio"] })
  const sliderApi = useSlider({
    orientation: "vertical",
    defaultValue: [30],
    step: 10,
  })
  return (
    <main>
      <button onClick={() => setSize((v) => (v === "sm" ? "lg" : "sm"))}>
        Resize
      </button>
      <button onClick={() => trigger.current?.focus()}>Focus trigger</button>
      <form id="compound-form">
        <Select.Root
          size={size}
          variant="filled"
          collection={collection}
          name="workspace"
          value={value}
          onValueChange={(event) => setValue(event.value)}
          slotProps={{ trigger: { className: "root-override" } }}
          rootProps={{ data: { owner: "compound" } }}
        >
          <Select.Label>Workspace</Select.Label>
          <Select.Control>
            <SelectTrigger ref={trigger} className="local-override">
              <Select.ValueText />
              <Select.Indicator>⌄</Select.Indicator>
            </SelectTrigger>
          </Select.Control>
          <Select.Positioner>
            <Select.Content>
              {items.map((item) => (
                <Select.Item key={item.value} item={item}>
                  <Select.ItemText>{item.label}</Select.ItemText>
                  <Select.ItemIndicator>✓</Select.ItemIndicator>
                </Select.Item>
              ))}
            </Select.Content>
          </Select.Positioner>
          <Select.HiddenSelect />
        </Select.Root>
        <Checkbox.Root size="lg" name="consent" defaultChecked={false}>
          <Checkbox.Control>
            <Checkbox.Indicator>✓</Checkbox.Indicator>
          </Checkbox.Control>
          <Checkbox.Label>Consent</Checkbox.Label>
          <Checkbox.HiddenInput />
        </Checkbox.Root>
      </form>
      <Select.RootProvider value={api} size="sm">
        <Select.Label>External selection</Select.Label>
        <Select.Control>
          <Select.Trigger>
            <Select.ValueText />
          </Select.Trigger>
        </Select.Control>
        <Select.Positioner>
          <Select.Content>
            {items.map((item) => (
              <Select.Item key={item.value} item={item}>
                <Select.ItemText>{item.label}</Select.ItemText>
              </Select.Item>
            ))}
          </Select.Content>
        </Select.Positioner>
      </Select.RootProvider>
      <Dialog.Root size="lg">
        <Dialog.Trigger>Preferences</Dialog.Trigger>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content>
            <Dialog.Title>Preferences</Dialog.Title>
            <Dialog.Description>Compound content</Dialog.Description>
            <Dialog.Body>
              <Checkbox.Root size="sm">
                <Checkbox.Control />
                <Checkbox.Label>Nested consent</Checkbox.Label>
                <Checkbox.HiddenInput />
              </Checkbox.Root>
            </Dialog.Body>
            <Dialog.CloseTrigger>Close</Dialog.CloseTrigger>
          </Dialog.Content>
        </Dialog.Positioner>
      </Dialog.Root>
      <section id="extra-compounds">
        <Switch.Root size="lg">
          <Switch.Control>
            <Switch.Thumb />
          </Switch.Control>
          <Switch.Label>Notifications</Switch.Label>
          <Switch.HiddenInput role="switch" />
        </Switch.Root>
        <RadioGroup.Root
          size="lg"
          orientation="horizontal"
          defaultValue="studio"
        >
          <RadioGroup.Label>Mode</RadioGroup.Label>
          <RadioGroup.Items>
            {items.map((item) => (
              <RadioGroup.Item key={item.value} value={item.value}>
                <RadioGroup.ItemControl />
                <RadioGroup.ItemText>{item.label}</RadioGroup.ItemText>
                <RadioGroup.ItemHiddenInput />
              </RadioGroup.Item>
            ))}
          </RadioGroup.Items>
        </RadioGroup.Root>
        <Slider.RootProvider value={sliderApi} size="lg">
          <Slider.Label>Volume</Slider.Label>
          <Slider.ControlWrap>
            <Slider.Control>
              <Slider.Track>
                <Slider.Range />
              </Slider.Track>
              <Slider.Thumb index={0}>
                <Slider.HiddenInput />
              </Slider.Thumb>
            </Slider.Control>
          </Slider.ControlWrap>
        </Slider.RootProvider>
        <NumberInput.Root size="lg" defaultValue="2" min={0} max={10}>
          <NumberInput.Label>Quantity</NumberInput.Label>
          <NumberInput.Control>
            <NumberInput.DecrementTrigger>-</NumberInput.DecrementTrigger>
            <NumberInput.Input />
            <NumberInput.IncrementTrigger>+</NumberInput.IncrementTrigger>
          </NumberInput.Control>
        </NumberInput.Root>
        <Combobox.Root collection={collection} size="sm">
          <Combobox.Label>Search</Combobox.Label>
          <Combobox.Control>
            <Combobox.Input />
            <Combobox.Trigger>⌄</Combobox.Trigger>
          </Combobox.Control>
          <Combobox.Positioner>
            <Combobox.Content>
              {items.map((item) => (
                <Combobox.Item key={item.value} item={item}>
                  <Combobox.ItemText>{item.label}</Combobox.ItemText>
                </Combobox.Item>
              ))}
            </Combobox.Content>
          </Combobox.Positioner>
        </Combobox.Root>
      </section>
      <form id="public-form">
        <PublicSelect
          label="Public workspace"
          description="Choose your workspace"
          options={items}
          value={workspace}
          onValueChange={setWorkspace}
          name="workspace"
          size="sm"
          slotProps={{ trigger: { className: "workspace-trigger" } }}
        />
      </form>
      <Select.PropsProvider
        value={{
          size: "lg",
          slotProps: { trigger: { className: "provider-override" } },
        }}
      >
        <InternalSelect
          label="Ready choice"
          options={items}
          defaultValue="studio"
          slotProps={{ trigger: { className: "ready-local" } }}
        />
      </Select.PropsProvider>
    </main>
  )
}
