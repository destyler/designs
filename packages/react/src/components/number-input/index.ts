import { NumberInputReady } from "./number-input-ready"
import * as namespace from "./namespace"
export const NumberInput = /* @__PURE__ */ Object.assign(
  NumberInputReady,
  namespace,
)
export { NumberInputReady }
export {
  NumberInputRoot,
  NumberInputPropsProvider,
  NumberInputRootProvider,
  NumberInputLabel,
  NumberInputControl,
  NumberInputDecrementTrigger,
  NumberInputInput,
  NumberInputIncrementTrigger,
  NumberInputContext,
  NumberInputDescription,
  NumberInputError,
  useNumberInputStyles,
} from "./number-input"
export type {
  NumberInputRootProps,
  NumberInputRootProviderProps,
  NumberInputLabelProps,
  NumberInputControlProps,
  NumberInputDecrementTriggerProps,
  NumberInputInputProps,
  NumberInputIncrementTriggerProps,
} from "./number-input"
export type { NumberInputProps } from "../../../../shared/types"
