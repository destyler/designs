import type { ReadySlotProps, CollapsibleSlot } from '../system/src/recipe-contract.js'
export type CollapsibleProps = {
  slotProps?: ReadySlotProps<CollapsibleSlot>;
  trigger: string;
  open?: boolean;
  defaultOpen?: boolean;
  disabled?: boolean;
  onOpenChange?: (open: boolean) => void;
};
