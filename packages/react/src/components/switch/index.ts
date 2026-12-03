import { SwitchReady } from "./switch-ready"
import * as namespace from "./namespace"
export const Switch = /* @__PURE__ */ Object.assign(SwitchReady, namespace)
export { SwitchReady }
export {
  SwitchRoot,
  SwitchPropsProvider,
  SwitchRootProvider,
  SwitchControl,
  SwitchThumb,
  SwitchLabel,
  SwitchHiddenInput,
  SwitchContext,
  SwitchDescription,
  SwitchError,
  useSwitchStyles,
} from "./switch"
export type {
  SwitchRootProps,
  SwitchRootProviderProps,
  SwitchControlProps,
  SwitchThumbProps,
  SwitchLabelProps,
} from "./switch"
export type { SwitchProps } from "../../../../shared/types"
