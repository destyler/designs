import { catalog } from './catalog.ts'
import type { Demo } from './demo-types.ts'

export const frameworkNames = ['React', 'Vue', 'Svelte', 'Solid'] as const
export type FrameworkName = typeof frameworkNames[number]
export type Family = keyof typeof catalog
export type Control = {
  control: 'boolean' | 'text' | 'number' | 'select' | { type: 'number'; min?: number; max?: number; step?: number }
  options?: readonly (string | number)[]
  description?: string
}
export type Scenario = {
  name: string
  demo: Demo
  argTypes: Record<string, Control>
  initialOnly?: readonly string[]
  description?: string
}
const sizes = ['sm', 'md', 'lg'] as const
const noSemanticSize = new Set<Family>(['AspectRatio', 'QRCode', 'ScrollArea', 'Separator', 'Splitter'])
export const independentExtensions = new Set<Family>(['Autocomplete', 'Clipboard', 'ColorPicker', 'Dynamic', 'Edit', 'FileUpload', 'FloatingPanel', 'NumberInput', 'QRCode', 'Signature', 'Steps', 'Timer', 'Tour', 'Tree'])
const bool = (description: string): Control => ({ control: 'boolean', description })
const number = (description: string, min?: number, max?: number, step = 1): Control => ({ control: { type: 'number', min, max, step }, description })
const choice = (options: readonly (string | number)[], description: string): Control => ({ control: 'select', options, description })
const text = (description: string): Control => ({ control: 'text', description })

// Only explicitly supported, safely editable public props are exposed as Controls.
// Native callbacks, required item structures and initial-only values use separate
// examples rather than arbitrary object editors that could create invalid states.
const controls: Partial<Record<Family, Record<string, Control>>> = {
  AspectRatio: { ratio: choice([1, 4 / 3, 16 / 9, 21 / 9], 'Aspect ratio') },
  Avatar: { fallback: text('Fallback initials'), dot: text('Accessible status dot label') },
  AvatarGroup: { max: number('Maximum visible avatars', 1, 6) },
  Carousel: { dots: bool('Show clickable slide indicators'), loop: bool('Wrap after the first or last slide'), motion: choice(['scroll', 'slide'], 'Native scroll or a timed slide transition'), autoplay: bool('Automatically advance in slide mode'), interval: number('Milliseconds between slides; 0 disables rotation', 0, 12000), throttleNavigation: bool('Throttle pointer arrows and indicator hover like Element Plus'), pauseOnHover: bool('Pause while the pointer is inside'), indicatorTrigger: choice(['click', 'hover'], 'Mouse interaction that selects an indicator') },
  Breadcrumbs: { separator: text('Separator text') },
  Calendar: { showOutsideDays: bool('Show dates outside current month'), navigationMode: choice(['browse', 'select'], 'Browse months or select a destination date') },
  Checkbox: { disabled: bool('Disable interaction'), required: bool('Required field'), variant: choice(['solid', 'outline'], 'Visual variant') },
  Collapse: { collapsible: bool('Allow closing the active item'), disabled: bool('Disable interaction') },
  Collapsible: { disabled: bool('Disable interaction') },
  ColorPicker: { disabled: bool('Disable interaction'), showAlpha: bool('Enable opacity'), clearable: bool('Allow clearing') },
  Autocomplete: { openOnFocus: bool('Suggest on focus'), disabled: bool('Disable input'), readOnly: bool('Prevent editing'), placeholder: text('Input placeholder') },
  Combobox: { disabled: bool('Disable interaction'), readOnly: bool('Read-only input'), openOnFocus: bool('Open suggestions when focusing the input'), placeholder: text('Search placeholder') },
  Dynamic: { disabled: bool('Disable interaction') },
  Edit: { disabled: bool('Disable interaction') },
  Field: { disabled: bool('Disable interaction'), readOnly: bool('Read-only field'), required: bool('Required field'), placeholder: text('Input placeholder') },
  Fieldset: { disabled: bool('Disable nested fields') },
  FileUpload: { disabled: bool('Disable file selection'), maxFiles: number('Maximum files', 1, 10) },
  Menu: { triggerMode: choice(['click', 'hover'], 'Open with click or pointer hover') },
  NavigationMenu: { triggerMode: choice(['click', 'hover'], 'Open with click or pointer hover') },
  NumberInput: { disabled: bool('Disable interaction'), required: bool('Required field'), readOnly: bool('Read-only field'), spinOnPress: bool('Repeat on hold'), spinDelay: number('Delay before repeat interval (ms)', 0, 1000, 50), spinInterval: number('Repeat interval (ms)', 25, 500, 25), stopSpinOnPointerLeave: bool('Stop repeating when the pressed trigger is left') },
  Pagination: { count: number('Total items', 0, 1000, 10), disabled: bool('Disable all pagination controls'), pagerCount: number('Odd maximum number of numeric pages', 5, 21, 2) },
  Tree: { expandOnClickNode: bool('Expand or collapse by clicking a branch row') },
  OTPInput: { entryMode: choice(['positional','first-empty'], 'Choose how editing skips earlier empty cells'), mask: bool('Mask digits'), disabled: bool('Disable interaction') },
  Popover: { showClose: bool('Show a close button'), width: number('Custom panel width in CSS pixels', 80, 480, 10), placement: choice(['top','top-start','top-end','bottom','bottom-start','bottom-end','left','left-start','left-end','right','right-start','right-end'], 'Preferred collision-aware placement') },
  Progress: { value: number('Current progress', 0, 100) },
  QRCode: { size: number('Square dimensions in CSS pixels (not semantic size)', 96, 512, 8) },
  RadioGroup: { disabled: bool('Disable interaction'), orientation: choice(['vertical', 'horizontal'], 'Item orientation') },
  ScrollArea: { maxHeight: number('Maximum height in CSS pixels', 48, 400, 8), orientation: choice(['vertical', 'horizontal', 'both'], 'Enabled scroll axes') },
  Select: { disabled: bool('Disable interaction'), required: bool('Required field'), variant: choice(['outline', 'filled'], 'Visual variant'), placeholder: text('Selection placeholder') },
  Separator: { orientation: choice(['horizontal', 'vertical'], 'Separator orientation') },
  Signature: { disabled: bool('Disable drawing') },
  Slider: { disabled: bool('Disable interaction'), orientation: choice(['horizontal', 'vertical'], 'Slider orientation') },
  Switch: { disabled: bool('Disable interaction'), required: bool('Required field') },
  Tabs: { orientation: choice(['horizontal', 'vertical'], 'Tab orientation'), activationMode: choice(['automatic', 'manual'], 'Keyboard activation') },
  Toggle: { disabled: bool('Disable interaction'), variant: choice(['outline', 'solid'], 'Visual variant') },
  ToggleGroup: { disabled: bool('Disable interaction'), orientation: choice(['horizontal', 'vertical'], 'Item orientation') },
}
const initialValues: Partial<Record<Family, Record<string, unknown>>> = {
  ScrollArea: { orientation: 'vertical' },
  Avatar: { fallback: 'AL' }, Carousel: { dots: false }, Breadcrumbs: { separator: '/' }, Calendar: { showOutsideDays: true },
  Checkbox: { variant: 'solid', disabled: false, required: false }, Collapse: { disabled: false },
  Collapsible: { disabled: false }, ColorPicker: { disabled: false, showAlpha: false, clearable: true }, Combobox: { disabled: false },
  Dynamic: { disabled: false }, Edit: { disabled: false }, Field: { disabled: false, readOnly: false },
  Fieldset: { disabled: false }, FileUpload: { disabled: false }, NumberInput: { disabled: false, required: false, readOnly: false },
  OTPInput: { disabled: false, mask: false }, RadioGroup: { disabled: false, orientation: 'vertical' },
  Select: { disabled: false, required: false, variant: 'outline' }, Signature: { disabled: false },
  Slider: { disabled: false, orientation: 'horizontal' }, Switch: { disabled: false, required: false },
  Tabs: { orientation: 'horizontal', activationMode: 'automatic' }, Toggle: { disabled: false, variant: 'outline' },
  ToggleGroup: { disabled: false, orientation: 'horizontal' },
}

// Each named scenario passes real native props. The packed-source check compiles
// every example separately against all four packages, not only the React types.
// Showcase behavior is explicit and travels with the example source, not the
// toolbar's visual preset. Keep bare-component behavior as its own story.
const primaryExamples: Partial<Record<Family, { args: Record<string, unknown>; description: string }>> = {
  Autocomplete: {
    args: {},
    description: 'Free-text input with asynchronous suggestions. Type any city or select a suggestion with the keyboard or pointer; this is not the selection-only Combobox.',
  },
  Calendar: {
    args: { navigationMode: 'select' },
    description: 'Calendar opts into Element Plus–style date selection with navigationMode="select". Previous Month, Today and Next Month change the selected date. Browse Only shows the unchanged component default.',
  },
  Tree: {
    args: { expandOnClickNode: true },
    description: 'Tree opts into Element Plus–style expansion with expandOnClickNode. Clicking the branch label toggles its children. Arrow Only shows the unchanged component default.',
  },
}
const longIdentifier = 'DesignSystemWorkspaceInternationalizationAccessibilityResponsiveComponentName'
const variants: Partial<Record<Family, Record<string, Record<string, unknown>>>> = {
  AspectRatio: { Square: { ratio: 1 }, Portrait: { ratio: 3 / 4 } },
  Avatar: { CustomFallback: { fallback: 'DL' }, StatusDot: { dot: 'Online' }, Image: { src: 'data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2032%2032%22%3E%3Crect%20width=%2232%22%20height=%2232%22%20fill=%22%23d4d4d8%22/%3E%3Ccircle%20cx=%2216%22%20cy=%2211%22%20r=%226%22%20fill=%22%2371717a%22/%3E%3Cpath%20d=%22M5%2032A11%2011%200%200%201%2027%2032%22%20fill=%22%2371717a%22/%3E%3C/svg%3E' } },
  AvatarGroup: { Compact: { max: 2 }, OverflowTooltip: { max: 2, showOverflowTooltip: true }, All: { max: 5 } },
  Carousel: { ThrottledNavigation: { dots: true, loop: true, motion: 'slide', indicatorTrigger: 'hover', throttleNavigation: true }, DisabledAutoplay: { dots: true, loop: true, motion: 'slide', autoplay: true, interval: 0 }, Dots: { dots: true }, LoopingTransition: { dots: true, loop: true, motion: 'slide' }, ElementPlusAutoplay: { dots: true, loop: true, motion: 'slide', autoplay: true, interval: 3000, pauseOnHover: true, indicatorTrigger: 'hover' }, AutoplayWithoutHoverPause: { dots: true, loop: true, motion: 'slide', autoplay: true, interval: 3000, pauseOnHover: false, indicatorTrigger: 'hover' } },
  Calendar: { BrowseOnly: {}, HideOutsideDays: { showOutsideDays: false }, SelectionNavigation: { navigationMode: 'select' }, ControlledVeto: { navigationMode: 'select', value: '2026-05-15' }, LocalizedNavigation: { navigationMode: 'select', locale: 'zh-CN', previousMonthLabel: '上个月', todayLabel: '今天', nextMonthLabel: '下个月' }, ConstrainedNavigation: { navigationMode: 'select', min: '2026-05-10', max: '2026-06-15', disabledDates: ['2026-06-01'] } },
  Checkbox: { LongContent: { label: longIdentifier, description: 'A long identifier must wrap without pushing the checkbox outside its container.' }, Checked: { defaultChecked: true }, Disabled: { disabled: true }, Invalid: { error: 'Select this option to continue.' }, Outline: { variant: 'outline' } },
  Clipboard: { Empty: { value: '' } },
  Collapse: { Multiple: { multiple: true, defaultValue: ['getting-started', 'themes'] }, Disabled: { disabled: true } },
  Collapsible: { Open: { defaultOpen: true }, Disabled: { disabled: true } },
  ColorPicker: { Empty: { defaultValue: '' }, Transparency: { showAlpha: true, defaultValue: '#27AE60CC' }, Predefined: { presets: ['#2563EB', '#7C3AED', '#0F766E'], defaultValue: '#2563EB' }, CustomPresets: { presets: ['#171717', '#525252', '#A3A3A3'], defaultValue: '#525252' }, Disabled: { disabled: true }, NonClearable: { clearable: false } },
  Autocomplete: { InputOnly: { openOnFocus: false }, Disabled: { disabled: true }, ReadOnly: { readOnly: true, defaultValue: 'Tokyo' } },
  Combobox: { Selected: { defaultValue: 'ada' }, Disabled: { disabled: true }, FocusOpen: { openOnFocus: true }, FocusOpenDisabled: { openOnFocus: true, disabled: true }, FocusOpenReadOnly: { openOnFocus: true, readOnly: true, defaultValue: 'ada' }, FocusOpenSelected: { openOnFocus: true, defaultValue: 'ada' } },
  Dialog: { Open: { defaultOpen: true } },
  Dynamic: { Empty: { defaultValue: [] }, TagLimit: { maxTags: 2 }, Disabled: { disabled: true } },
  Edit: { Empty: { defaultValue: '', placeholder: 'Enter a name' }, Disabled: { disabled: true } },
  Field: { ReadOnly: { readOnly: true, defaultValue: 'ada@example.com' }, Disabled: { disabled: true }, Invalid: { error: 'Enter a valid email address.' }, Password: { type: 'password', label: 'Password', placeholder: 'Enter a password' } },
  Fieldset: { Disabled: { disabled: true } },
  FileUpload: { SingleFile: { maxFiles: 1 }, Disabled: { disabled: true } },
  FloatingPanel: { Open: { defaultOpen: true } },
  Menu: { Hover: { triggerMode: 'hover' }, LongContent: { trigger: longIdentifier, items: [{ label: longIdentifier, value: 'rename' }, { label: 'Duplicate document', value: 'duplicate' }] } },
  NumberInput: { Decimal: { min: 0, max: 10, step: 0.5, defaultValue: '2.5' }, LongPress: { spinDelay: 600, spinInterval: 100, stopSpinOnPointerLeave: false, max: 100 }, LongPressControlledVeto: { spinDelay: 600, spinInterval: 100, stopSpinOnPointerLeave: false, value: '10' }, LongPressControlledVetoMin: { spinDelay: 600, spinInterval: 100, stopSpinOnPointerLeave: false, value: '1' }, SingleStep: { spinOnPress: false }, ReadOnly: { readOnly: true }, Invalid: { error: 'Choose a valid quantity.' }, Disabled: { disabled: true } },
  OTPInput: { Masked: { mask: true }, Disabled: { disabled: true }, FirstEmpty: { entryMode: 'first-empty', defaultValue: ['1','','3'] }, FirstEmptyControlled: { entryMode: 'first-empty', value: ['1','','3'] }, PositionalGap: { defaultValue: ['1','','3'] } },
  NavigationMenu: { ActiveSelection: { defaultActiveId: 'overview' }, ActiveControlled: { activeId: 'overview' }, Hover: { triggerMode: 'hover', defaultActiveId: 'overview', items: [
    { id: 'overview', label: 'Overview', href: '#overview', current: true },
    { id: 'resources', label: 'Resources', links: [{ id: 'design', label: 'Design', href: '#design' }, { id: 'engineering', label: 'Engineering', href: '#engineering' }] },
    { id: 'tools', label: 'Tools', links: [{ id: 'settings', label: 'Settings', href: '#settings' }] },
    { id: 'unavailable', label: 'Unavailable', disabled: true, links: [{ id: 'locked', label: 'Locked', href: '#locked' }] },
  ] } },
  Pagination: { FirstPage: { defaultPage: 1 }, LastPage: { defaultPage: 9 }, FastJump: { count: 200, defaultPage: 10, pagerCount: 7 }, FastJumpNearStart: { count: 200, defaultPage: 3, pagerCount: 7 }, FastJumpNearEnd: { count: 200, defaultPage: 17, pagerCount: 7 }, FastJumpDisabled: { count: 200, defaultPage: 10, pagerCount: 7, disabled: true }, FastJumpControlledVeto: { count: 200, page: 10, pagerCount: 7 } },
  Popover: { Open: { defaultOpen: true }, CustomWidth: { width: 260 }, PreferredTop: { placement: 'top' }, CustomWidthNarrow: { width: 480 }, ContentOnly: { title: undefined, description: undefined, showClose: false } },
  Progress: { Indeterminate: { value: null }, Complete: { value: 100 }, CustomRange: { min: 20, max: 80, value: 35 } },
  QRCode: { Compact: { size: 96 }, Large: { size: 256 } },
  RadioGroup: { Horizontal: { orientation: 'horizontal' }, Disabled: { disabled: true } },
  ScrollArea: { Short: { maxHeight: 48 }, Tall: { maxHeight: 160 } },
  Select: { Empty: { options: [], emptyMessage: 'No workspaces available' }, LongContent: { label: 'Workspace', defaultValue: 'long', options: [{ label: longIdentifier, value: 'long' }, { label: 'Studio', value: 'studio' }] }, Selected: { defaultValue: 'studio' }, Invalid: { error: 'Choose a workspace.' }, Disabled: { disabled: true }, Filled: { variant: 'filled' }, Required: { required: true } },
  Separator: { Vertical: { orientation: 'vertical' } },
  Signature: { Disabled: { disabled: true } },
  Slider: { Vertical: { orientation: 'vertical' }, Disabled: { disabled: true } },
  Splitter: { Vertical: { orientation: 'vertical' }, Disabled: { disabled: true } },
  Steps: { InProgress: { defaultStep: 1 }, Completed: { defaultStep: 3 } },
  Switch: { Checked: { defaultChecked: true }, Disabled: { disabled: true }, Invalid: { error: 'Enable notifications to continue.' } },
  Tabs: { LongContent: { items: [{ value: 'overview', label: longIdentifier, content: 'The active tab stays inside its scrollable list.' }, { value: 'members', label: 'Members', content: 'Manage workspace members.' }] }, Vertical: { orientation: 'vertical' }, Manual: { activationMode: 'manual' } },
  Timer: { CustomLabels: { startLabel: 'Start session', pauseLabel: 'Pause session', resetLabel: 'Reset session' } },
  Toggle: { Pressed: { defaultPressed: true }, Solid: { variant: 'solid' }, Disabled: { disabled: true } },
  ToggleGroup: { Vertical: { orientation: 'vertical' }, MultipleSelected: { defaultValue: ['bold', 'italic'] }, Disabled: { disabled: true } },
  Tree: { ArrowOnly: {}, Selected: { defaultSelectedValue: ['guide'] }, Expanded: { defaultExpandedValue: ['documents', 'assets'] }, ExpandOnClick: { expandOnClickNode: true }, DisabledBranch: { expandOnClickNode: true, items: [{ value: 'documents', label: 'Documents', children: [{ value: 'guide', label: 'Guide.md' }] }, { value: 'assets', label: 'Assets', disabled: true, children: [{ value: 'logo', label: 'Logo.svg' }] }] } },
}

export function scenariosFor(family: Family): Scenario[] {
  const base: Demo = catalog[family]
  const semanticSize = !noSemanticSize.has(family)
  const argTypes = { ...(semanticSize ? { size: choice(sizes, 'Semantic density from the System preset') } : {}), ...controls[family] }
  const description = independentExtensions.has(family)
    ? 'Framework-native Destyler component. The Shadcn preset is an independent design for this family, not an official shadcn component. Element Plus has a separate visual reference or extension mapping.'
    : 'Framework-native Destyler component. Both presets provide independent styling; the Shadcn preset uses its official visual reference and Element Plus has a separate reference or extension mapping.'
  const args = { ...base.args, ...initialValues[family], ...(semanticSize ? { size: 'md' } : {}) }
  const primary = primaryExamples[family]
  const result: Scenario[] = [{
    name: 'Default',
    demo: { ...base, args: { ...args, ...primary?.args } },
    argTypes,
    description: primary?.description ?? description,
  }]
  if (semanticSize) for (const [name, size] of [['Small', 'sm'], ['Large', 'lg']]) result.push({ name, demo: { ...base, args: { ...args, size } }, argTypes, description })
  for (const [name, overrides] of Object.entries(variants[family] ?? {})) {
    const scenarioControls = Object.fromEntries(Object.entries(argTypes).filter(([key]) => key !== 'value' || overrides.value !== null))
    if (family === 'Progress' && typeof overrides.min === 'number' && typeof overrides.max === 'number')
      scenarioControls.value = number('Current progress in configured range', overrides.min, overrides.max)
    result.push({
      name, demo: { ...base, args: { ...args, ...overrides }, ...(family === 'NumberInput' && name.startsWith('LongPressControlledVeto') ? { numberInputVeto: true } : {}) }, argTypes: scenarioControls,
      description: family === 'NumberInput' && name.startsWith('LongPress')
        ? 'Opt in to the Element Plus repeat cadence through public props: press changes immediately, first repeat after 700 ms, then every 100 ms; leaving the trigger does not stop the original pointer. This behavior is independent of the visual preset.' + (name.startsWith('LongPressControlledVeto') ? ' The consumer records each requested value but deliberately leaves its controlled boundary value unchanged.' : '')
        : family === 'Carousel' && name === 'LoopingTransition'
          ? 'Opt in to wrapping and a timed slide transition. The default Carousel stays on native scrolling and does not wrap.'
          : family === 'Carousel' && name.includes('Autoplay')
            ? 'Three-second autoplay with hover indicators. Pause or restart with the rotation control; keyboard focus stops rotation, and reduced-motion users start paused. The visual preset does not change component behavior.'
          : family === 'Autocomplete' ? primaryExamples.Autocomplete?.description : description,
    })
  }
  if (family === 'Tooltip') result.push({
    name: 'Composition', demo: { args: {}, tooltipComposition: true, wide: true }, argTypes: {},
    description: 'Simultaneous pointer and keyboard help, collapsed avatars, and tooltips nested inside Dialog and Popover. Escape dismisses the active context without stealing focus.',
  })
  if (family === 'Tour') result.push({
    name: 'Anchored', demo: { ...base, anchors: [{ id: 'tour-projects', label: 'Projects' }, { id: 'tour-invite', label: 'Invite' }], args: { ...args, steps: [
      { id: 'projects', target: '#tour-projects', placement: 'bottom', title: 'Find your projects', description: 'All your projects are in the workspace.' },
      { id: 'invite', target: '#tour-invite', placement: 'top', title: 'Invite teammates', description: 'Share a workspace with the people you work with.' },
      { id: 'done', title: 'Ready to work', description: 'You can start using your workspace.' },
    ] } }, argTypes, description,
  })
  if (family === 'Select' || family === 'Checkbox') result.push({
    name: 'Controlled', demo: { ...base, args: { ...args, ...(family === 'Select' ? { value: 'studio' } : { checked: false }) }, controlled: family === 'Select' ? 'select' : 'checkbox' }, argTypes,
    description: 'Controlled native consumer example; interaction updates framework-local state. Changing size or disabled preserves the selected value.',
  })
  if (family === 'Select' || family === 'Field' || family === 'AspectRatio') result.push({
    name: 'CustomWidth', demo: { ...base, args, frame: { width: 240 } }, argTypes,
    description: 'A 240px consumer layout container; width is CSS on the wrapper, not an invented component prop.',
  })
  if (family === 'ScrollArea') result.push({
    name: 'Horizontal', demo: { ...base, child: undefined, args: { ...args, orientation: 'horizontal', maxHeight: 200 }, frame: { width: 200 }, scrollContent: { width: 400, height: 80, items: ['First column', 'Second column'] } }, argTypes,
    description: 'Scroll horizontally through wider consumer content without vertical scrolling.',
  }, {
    name: 'Both', demo: { ...base, child: undefined, args: { ...args, orientation: 'both', maxHeight: 200 }, frame: { width: 200 }, scrollContent: { width: 400, height: 400, items: ['Top left', 'Top right', 'Bottom left', 'Bottom right'] } }, argTypes,
    description: 'Two independent axes in a 200px viewport; both scrollbars and the corner are available.',
  }, {
    name: 'CustomHeight', demo: { ...base, args: { ...args, maxHeight: 192 }, frame: { width: 240, height: 220 } }, argTypes,
    description: 'A fixed-height consumer container with the public maxHeight prop (192 CSS px).',
  })
  return result
}

export const storyId = (family: string, framework: string, scenario = 'Default') => `${framework.toLowerCase()}-${family.toLowerCase()}--${scenario.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()}`
