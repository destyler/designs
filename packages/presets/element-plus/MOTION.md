# Component motion audit

Reference: pinned Element Plus Theme Chalk 2.14.9 (see UPSTREAM.json).
Motion lives in the individual recipes rather than in framework-specific styles.
Apply motion to visual feedback, not to the physical position of a dragged or
resized element. Respect prefers-reduced-motion and preserve the Kit's native
interaction semantics.

| Families | Motion policy |
| --- | --- |
| AspectRatio, Avatar, Fieldset, Label, QRCode, Separator | Static: no matching interactive transition in the mapped upstream anatomy. |
| AvatarGroup | Static avatars and count by default; optional overflow tooltip uses 300ms Theme Chalk fade with reduced-motion support. |
| Pagination | Static native page buttons; Theme Chalk does not animate the page change. |
| Splitter | Direct pointer tracking; no delayed pane movement. |
| Breadcrumbs | Link color. |
| Calendar | Day background/color and navigation button feedback. |
| Carousel | Native movement; arrows and indicators transition. |
| Checkbox, RadioGroup | Control state color/border feedback; checkbox indicator. |
| Clipboard, Edit, Dynamic | Input focus and button feedback, matching mapped input/button/tag styles. |
| ColorPicker, Field, NumberInput | Input focus; number step button feedback. |
| OTPInput | Immediate input outline, matching source (no authored transition). |
| Collapse, Collapsible | Height animation using Kit's measured height; trigger/indicator feedback. |
| Combobox, Select, Menu | Dropdown zoom/fade; input/trigger feedback. |
| Dialog | Overlay fade and vertical dialog entrance/exit. |
| FloatingPanel | Overlay fade and button feedback; no delayed drag. |
| HoverCard, Popover, Tooltip | Overlay fade and trigger feedback. |
| FileUpload | File row/name and action feedback. |
| NavigationMenu | Menu item state and overlay zoom/fade, as in Theme Chalk. |
| Progress | Range-width transition and 3s indeterminate motion. |
| ScrollArea | Scrollbar thumb color/opacity. |
| Signature, Timer | Button feedback; drawing and elapsed time remain immediate. |
| Slider | Thumb feedback; direct pointer tracking. |
| Steps | Current step and navigation feedback. |
| Switch | Track colors and thumb movement. |
| Tabs | Native measured active bar, 300ms cubic-bezier transition; panel visibility immediate. |
| Toast | Notification entry, visible dismissal fade, and stack geometry transitions. |
| Toggle, ToggleGroup | Selected/hover state color/border feedback. |
| Tour | Button feedback and visible native-modal entrance/exit fade. |
| Tree | Branch disclosure indicator and measured height enter/exit. |

Not all upstream components share Destyler's anatomy. The tables distinguish
static and direct-manipulation interactions from actual animated states; they do
not assert pixel-identical animation of every upstream state.

The real-catalog browser regression also observes visible animationstart
events for Menu, Popover, FloatingPanel, NavigationMenu, Tour, HoverCard,
Tooltip and Toast dismissal in all four frameworks. It verifies that each
component is hidden after its exit, rather than merely inspecting CSS.
