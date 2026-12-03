import { DialogReady } from "./dialog-ready"
import * as namespace from "./namespace"
export const Dialog = /* @__PURE__ */ Object.assign(DialogReady, namespace)
export { DialogReady }
export {
  DialogRoot,
  DialogPropsProvider,
  DialogRootProvider,
  DialogTrigger,
  DialogBackdrop,
  DialogPositioner,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogCloseTrigger,
  DialogContext,
  DialogBody,
  useDialogStyles,
} from "./dialog"
export type {
  DialogRootProps,
  DialogRootProviderProps,
  DialogTriggerProps,
  DialogBackdropProps,
  DialogPositionerProps,
  DialogContentProps,
  DialogTitleProps,
  DialogDescriptionProps,
  DialogCloseTriggerProps,
} from "./dialog"
export type { DialogProps } from "../../../../shared/types"
