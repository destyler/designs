import { aspectRatioRecipe } from "./aspect-ratio/index.js"
import { avatarRecipe, applyAvatarNova } from "./avatar/index.js"
import {
  avatarGroupRecipe,
  applyAvatarGroupNova,
} from "./avatar-group/index.js"
import { breadcrumbsRecipe, applyBreadcrumbsNova } from "./breadcrumbs/index.js"
import { carouselRecipe, applyCarouselNova } from "./carousel/index.js"
import { fieldsetRecipe, applyFieldsetNova } from "./fieldset/index.js"
import { labelRecipe } from "./label/index.js"
import { separatorRecipe } from "./separator/index.js"
import { scrollAreaRecipe, applyScrollAreaNova } from "./scroll-area/index.js"
import { splitterRecipe, applySplitterNova } from "./splitter/index.js"
import { clipboardRecipe, applyClipboardNova } from "./clipboard/index.js"
import {
  colorPickerRecipe,
  applyColorPickerNova,
} from "./color-picker/index.js"
import { dynamicRecipe, applyDynamicNova } from "./dynamic/index.js"
import { editRecipe, applyEditNova } from "./edit/index.js"
import { fieldRecipe, applyFieldNova } from "./field/index.js"
import { fileUploadRecipe, applyFileUploadNova } from "./file-upload/index.js"
import { otpInputRecipe, applyOtpInputNova } from "./otp-input/index.js"
import {
  toggleGroupRecipe,
  applyToggleGroupNova,
} from "./toggle-group/index.js"
import {
  floatingPanelRecipe,
  applyFloatingPanelNova,
} from "./floating-panel/index.js"
import { hoverCardRecipe, applyHoverCardNova } from "./hover-card/index.js"
import { popoverRecipe, applyPopoverNova } from "./popover/index.js"
import { qrCodeRecipe } from "./qr-code/index.js"
import { signatureRecipe, applySignatureNova } from "./signature/index.js"
import { timerRecipe, applyTimerNova } from "./timer/index.js"
import { toastRecipe, applyToastNova } from "./toast/index.js"
import { tooltipRecipe, applyTooltipNova } from "./tooltip/index.js"
import { tourRecipe, applyTourNova } from "./tour/index.js"
import { calendarRecipe, applyCalendarNova } from "./calendar/index.js"
import { collapseRecipe, applyCollapseNova } from "./collapse/index.js"
import {
  navigationMenuRecipe,
  applyNavigationMenuNova,
} from "./navigation-menu/index.js"
import { paginationRecipe, applyPaginationNova } from "./pagination/index.js"
import { stepsRecipe, applyStepsNova } from "./steps/index.js"
import { tabsRecipe, applyTabsNova } from "./tabs/index.js"
import { treeRecipe, applyTreeNova } from "./tree/index.js"
import { menuRecipe, applyMenuNova } from "./menu/index.js"
import { toggleRecipe, applyToggleNova } from "./toggle/index.js"
import { progressRecipe, applyProgressNova } from "./progress/index.js"
import { collapsibleRecipe, applyCollapsibleNova } from "./collapsible/index.js"
import { radioGroupRecipe, applyRadioGroupNova } from "./radio-group/index.js"
import { sliderRecipe, applySliderNova } from "./slider/index.js"
import {
  numberInputRecipe,
  applyNumberInputNova,
} from "./number-input/index.js"
import { comboboxRecipe, applyComboboxNova } from "./combobox/index.js"
import { selectRecipe, applySelectNova } from "./select/index.js"
import { checkboxRecipe, applyCheckboxNova } from "./checkbox/index.js"
import { switchRecipe, applySwitchNova } from "./switch/index.js"
import { dialogRecipe, applyDialogNova } from "./dialog/index.js"
import type { RecipePatch } from "@destyler-ui/system"
import { createNovaPatch } from "../shared/nova.js"

export const recipes = {
  "aspect-ratio": aspectRatioRecipe,
  avatar: avatarRecipe,
  "avatar-group": avatarGroupRecipe,
  breadcrumbs: breadcrumbsRecipe,
  carousel: carouselRecipe,
  fieldset: fieldsetRecipe,
  label: labelRecipe,
  separator: separatorRecipe,
  "scroll-area": scrollAreaRecipe,
  splitter: splitterRecipe,
  clipboard: clipboardRecipe,
  "color-picker": colorPickerRecipe,
  dynamic: dynamicRecipe,
  edit: editRecipe,
  field: fieldRecipe,
  "file-upload": fileUploadRecipe,
  "otp-input": otpInputRecipe,
  "toggle-group": toggleGroupRecipe,
  "floating-panel": floatingPanelRecipe,
  "hover-card": hoverCardRecipe,
  popover: popoverRecipe,
  "qr-code": qrCodeRecipe,
  signature: signatureRecipe,
  timer: timerRecipe,
  toast: toastRecipe,
  tooltip: tooltipRecipe,
  tour: tourRecipe,
  calendar: calendarRecipe,
  collapse: collapseRecipe,
  "navigation-menu": navigationMenuRecipe,
  pagination: paginationRecipe,
  steps: stepsRecipe,
  tabs: tabsRecipe,
  tree: treeRecipe,
  menu: menuRecipe,
  toggle: toggleRecipe,
  progress: progressRecipe,
  collapsible: collapsibleRecipe,
  "radio-group": radioGroupRecipe,
  slider: sliderRecipe,
  "number-input": numberInputRecipe,
  combobox: comboboxRecipe,
  select: selectRecipe,
  checkbox: checkboxRecipe,
  switch: switchRecipe,
  dialog: dialogRecipe,
}

export function applyComponentNovaStyles(recipes: Record<string, RecipePatch>) {
  applyAvatarNova(createNovaPatch(recipes["avatar"]))
  applyAvatarGroupNova(createNovaPatch(recipes["avatar-group"]))
  applyBreadcrumbsNova(createNovaPatch(recipes["breadcrumbs"]))
  applyCarouselNova(createNovaPatch(recipes["carousel"]))
  applyFieldsetNova(createNovaPatch(recipes["fieldset"]))
  applyScrollAreaNova(createNovaPatch(recipes["scroll-area"]))
  applySplitterNova(createNovaPatch(recipes["splitter"]))
  applyClipboardNova(createNovaPatch(recipes["clipboard"]))
  applyColorPickerNova(createNovaPatch(recipes["color-picker"]))
  applyDynamicNova(createNovaPatch(recipes["dynamic"]))
  applyEditNova(createNovaPatch(recipes["edit"]))
  applyFieldNova(createNovaPatch(recipes["field"]))
  applyFileUploadNova(createNovaPatch(recipes["file-upload"]))
  applyOtpInputNova(createNovaPatch(recipes["otp-input"]))
  applyToggleGroupNova(createNovaPatch(recipes["toggle-group"]))
  applyFloatingPanelNova(createNovaPatch(recipes["floating-panel"]))
  applyHoverCardNova(createNovaPatch(recipes["hover-card"]))
  applyPopoverNova(createNovaPatch(recipes["popover"]))
  applySignatureNova(createNovaPatch(recipes["signature"]))
  applyTimerNova(createNovaPatch(recipes["timer"]))
  applyToastNova(createNovaPatch(recipes["toast"]))
  applyTooltipNova(createNovaPatch(recipes["tooltip"]))
  applyTourNova(createNovaPatch(recipes["tour"]))
  applyCalendarNova(createNovaPatch(recipes["calendar"]))
  applyCollapseNova(createNovaPatch(recipes["collapse"]))
  applyNavigationMenuNova(createNovaPatch(recipes["navigation-menu"]))
  applyPaginationNova(createNovaPatch(recipes["pagination"]))
  applyStepsNova(createNovaPatch(recipes["steps"]))
  applyTabsNova(createNovaPatch(recipes["tabs"]))
  applyTreeNova(createNovaPatch(recipes["tree"]))
  applyMenuNova(createNovaPatch(recipes["menu"]))
  applyToggleNova(createNovaPatch(recipes["toggle"]))
  applyProgressNova(createNovaPatch(recipes["progress"]))
  applyCollapsibleNova(createNovaPatch(recipes["collapsible"]))
  applyRadioGroupNova(createNovaPatch(recipes["radio-group"]))
  applySliderNova(createNovaPatch(recipes["slider"]))
  applyNumberInputNova(createNovaPatch(recipes["number-input"]))
  applyComboboxNova(createNovaPatch(recipes["combobox"]))
  applySelectNova(createNovaPatch(recipes["select"]))
  applyCheckboxNova(createNovaPatch(recipes["checkbox"]))
  applySwitchNova(createNovaPatch(recipes["switch"]))
  applyDialogNova(createNovaPatch(recipes["dialog"]))
}
