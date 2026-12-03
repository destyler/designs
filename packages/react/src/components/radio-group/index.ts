import { RadioGroupReady } from "./radio-group-ready"
import * as namespace from "./namespace"
export const RadioGroup = /* @__PURE__ */ Object.assign(
  RadioGroupReady,
  namespace,
)
export { RadioGroupReady }
export {
  RadioGroupRoot,
  RadioGroupPropsProvider,
  RadioGroupRootProvider,
  RadioGroupLabel,
  RadioGroupItem,
  RadioGroupItemControl,
  RadioGroupItemText,
  RadioGroupItemHiddenInput,
  RadioGroupContext,
  RadioGroupItemContext,
  RadioGroupIndicator,
  RadioGroupItems,
  useRadioGroupStyles,
} from "./radio-group"
export type {
  RadioGroupRootProps,
  RadioGroupRootProviderProps,
  RadioGroupLabelProps,
  RadioGroupItemProps,
  RadioGroupItemControlProps,
  RadioGroupItemTextProps,
} from "./radio-group"
export type { RadioGroupProps } from "../../../../shared/types"
