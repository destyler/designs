import { resolveFieldApi, resolveSingleSelection, toSingleSelection, resolveRootApi, attachRootRef, attachNativeRef, resolveSlotClass, resolveRecipeApi } from '../../shared/component-api';
import { validateAccessibleText } from '../../shared/accessible-text';
import { HiddenSelect } from './HiddenSelect';
import { validateSelectOptions } from '../../shared/select-options';
import { createSignal, createUniqueId, createMemo, createEffect, onCleanup, untrack, type JSX } from 'solid-js';
import { Checkbox as C, Select as S, Dialog as D, createListCollection, useFieldContext } from '@destyler-kit/solid';
import type { CheckboxProps, SelectProps, DialogProps } from '../../shared/types';
export function Checkbox(props: CheckboxProps) {
 const label=createMemo(()=>validateAccessibleText(props.label,'Checkbox','label'));
 const [local, setLocal] = createSignal(props.defaultChecked ?? false);
 const errorId=createUniqueId();const descriptionId=`${errorId}-description`;const field=useFieldContext();let container:HTMLDivElement|undefined;
 const root=createMemo(()=>resolveRootApi(props.rootProps)); createEffect(()=>{const callback=props.rootRef;const cleanup=untrack(()=>attachRootRef(callback,container));if(cleanup)onCleanup(cleanup)});createEffect(()=>{const callback=props.inputRef;const cleanup=untrack(()=>attachNativeRef('checkbox',callback,container));if(cleanup)onCleanup(cleanup)});
 const api=createMemo(()=>resolveFieldApi(props,{description:descriptionId,error:errorId},field?.()));const describedBy=()=>api().accessibility.describedBy;
 createEffect(()=>{const error=props.error??'';container?.querySelector('input')?.setCustomValidity(error)});
 return <div ref={container} class={root().className} {...root().attributes} {...resolveRecipeApi('checkbox',props)}><C.Root class={resolveSlotClass(props.slotProps,'root')} required={props.required} invalid={api().behavior.invalid} name={props.name} disabled={props.disabled} checked={props.checked ?? local()} onCheckedChange={d => { const value=d.checked === true; setLocal(value); props.onCheckedChange?.(value); }}><C.Control class={resolveSlotClass(props.slotProps,'control')} aria-describedby={describedBy()}><C.Indicator class={resolveSlotClass(props.slotProps,'indicator')}><span aria-hidden="true">✓</span></C.Indicator></C.Control><C.Label class={resolveSlotClass(props.slotProps,'label')}>{label()}</C.Label><C.HiddenInput aria-describedby={describedBy()} /></C.Root>{api().text.hasDescription && <p id={descriptionId} class={resolveSlotClass(props.slotProps,'description','rd-description')}>{props.description}</p>}{props.error && <span id={errorId} class={resolveSlotClass(props.slotProps,'error','rd-error')}>{props.error}</span>}</div>;
}
export function Select(props: SelectProps) {
 const emptyMessage=createMemo(()=>validateAccessibleText(props.emptyMessage ?? 'No options available','Select','emptyMessage'));
 const emptyId=createUniqueId();
 const label=createMemo(()=>validateAccessibleText(props.label,'Select','label'));
 const [local,setLocal]=createSignal(props.defaultValue ?? ''); const requested=() => props.value ?? local();
 // Keep the primitive requested value as its reset baseline; normalize only the native control.
 const selection=createMemo(()=>resolveSingleSelection(requested(),props.options));const value=()=>selection().visibleValue;
 let container: HTMLDivElement | undefined; const root=createMemo(()=>resolveRootApi(props.rootProps)); createEffect(()=>{const callback=props.rootRef;const cleanup=untrack(()=>attachRootRef(callback,container));if(cleanup)onCleanup(cleanup)});createEffect(()=>{const callback=props.triggerRef;const cleanup=untrack(()=>attachNativeRef('select',callback,container));if(cleanup)onCleanup(cleanup)});
 const errorId=createUniqueId();const descriptionId=`${errorId}-description`;const field=useFieldContext();const api=createMemo(()=>resolveFieldApi(props,{description:descriptionId,error:errorId,empty:emptyId},field?.(),props.options.length===0));const describedBy=()=>api().accessibility.describedBy;
 createEffect(()=>{const error=props.error??'';container?.querySelector('select')?.setCustomValidity(error)});
 const sync=()=>{const input=container?.querySelector('select');if(input?.isConnected){for(const option of input.options)option.toggleAttribute('selected',option.value===value());input.value=value();}};
 createEffect(()=>{value();props.options.map(option=>option.value);queueMicrotask(sync);});
 const collection=createMemo(() => createListCollection({items:validateSelectOptions(props.options)}));
 return <div ref={container} class={root().className} {...root().attributes} {...resolveRecipeApi('select',props)}><S.Root class={resolveSlotClass(props.slotProps,'root')} required={props.required} invalid={api().behavior.invalid} name={props.name} disabled={props.disabled} collection={collection()} value={selection().primitiveValue} onValueChange={d=>{const next=toSingleSelection(d.value);setLocal(next);props.onValueChange?.(next);queueMicrotask(sync);}}><S.Label class={resolveSlotClass(props.slotProps,'label')}>{label()}</S.Label><S.Control class={resolveSlotClass(props.slotProps,'control')}><S.Trigger class={resolveSlotClass(props.slotProps,'trigger')} data-placeholder-shown={value()?undefined:''} aria-required={api().accessibility.required||undefined} aria-describedby={describedBy()}><S.ValueText class={resolveSlotClass(props.slotProps,'valueText')} placeholder={props.placeholder ?? 'Choose an option'} /><S.Indicator class={resolveSlotClass(props.slotProps,'indicator')}><span aria-hidden="true">⌄</span></S.Indicator></S.Trigger></S.Control>{api().text.hasDescription && <p id={descriptionId} class={resolveSlotClass(props.slotProps,'description','rd-description')}>{props.description}</p>}{props.options.length===0 && <span id={emptyId} class={resolveSlotClass(props.slotProps,'empty','rd-empty')}>{emptyMessage()}</span>}<S.Positioner class={resolveSlotClass(props.slotProps,'positioner')}><S.Content class={resolveSlotClass(props.slotProps,'content')}>{props.options.map(option=><S.Item class={resolveSlotClass(props.slotProps,'item')} item={option}><S.ItemText class={resolveSlotClass(props.slotProps,'itemText')}>{option.label}</S.ItemText><S.ItemIndicator class={resolveSlotClass(props.slotProps,'itemIndicator')}><span aria-hidden="true">✓</span></S.ItemIndicator></S.Item>)}</S.Content></S.Positioner><HiddenSelect descriptionId={api().text.hasDescription?descriptionId:undefined} emptyId={props.options.length===0?emptyId:undefined} errorId={props.error?errorId:undefined} invalid={api().behavior.invalid} /></S.Root>{props.error && <span id={errorId} class={resolveSlotClass(props.slotProps,'error','rd-error')}>{props.error}</span>}</div>;
}
// Own the optional description link: the primitive only detects its presence when opening.
export function Dialog(props: DialogProps & { children?: JSX.Element }) {
 const closeLabel=createMemo(()=>validateAccessibleText(props.closeLabel ?? 'Close','Dialog','closeLabel'));
 const trigger=createMemo(()=>validateAccessibleText(props.trigger,'Dialog','trigger'));
 const title=createMemo(()=>validateAccessibleText(props.title,'Dialog','title'));
 const [local,setLocal]=createSignal(props.defaultOpen ?? false); const descriptionId=createUniqueId();let container:HTMLDivElement|undefined; const root=createMemo(()=>resolveRootApi(props.rootProps));createEffect(()=>{const callback=props.rootRef;const cleanup=untrack(()=>attachRootRef(callback,container));if(cleanup)onCleanup(cleanup)});createEffect(()=>{const callback=props.triggerRef;const cleanup=untrack(()=>attachNativeRef('dialog',callback,container));if(cleanup)onCleanup(cleanup)});
 return <div ref={container} class={root().className} {...root().attributes} {...resolveRecipeApi('dialog',props)}><D.Root open={props.open ?? local()} onOpenChange={d=>{setLocal(d.open);props.onOpenChange?.(d.open);}}><D.Trigger class={resolveSlotClass(props.slotProps,'trigger','rd-button')}>{trigger()}</D.Trigger><D.Backdrop class={resolveSlotClass(props.slotProps,'backdrop')} /><D.Positioner class={resolveSlotClass(props.slotProps,'positioner')}><D.Content class={resolveSlotClass(props.slotProps,'content')} aria-describedby={props.description ? descriptionId : undefined}><D.Title class={resolveSlotClass(props.slotProps,'title')}>{title()}</D.Title>{props.description && <D.Description class={resolveSlotClass(props.slotProps,'description')} id={descriptionId}>{props.description}</D.Description>}<div class={resolveSlotClass(props.slotProps,'body','rd-dialog-body')}>{props.children}</div><D.CloseTrigger class={resolveSlotClass(props.slotProps,'closeTrigger','rd-button')}>{closeLabel()}</D.CloseTrigger></D.Content></D.Positioner></D.Root></div>;
}

export { Switch } from './Switch'
export { Progress } from './Progress'
export { Collapsible } from './Collapsible'
export { Pagination } from './Pagination'
export { Tabs } from './Tabs'
export { Toggle } from './Toggle'
export { Separator } from './Separator'
export { Fieldset } from './Fieldset'
export { Avatar } from './Avatar'
export { AspectRatio } from './AspectRatio'
export { Breadcrumbs } from './Breadcrumbs'
export { RadioGroup } from './RadioGroup'
export { Field } from './Field'
export { Label } from './Label'
export { NumberInput } from './NumberInput'
export { Slider } from './Slider'
export { FileUpload } from './FileUpload'
export { OTPInput } from './OTPInput'
export { ScrollArea } from './ScrollArea'
export { Collapse } from './Collapse'
export { Splitter } from './Splitter'
export { Steps } from './Steps'
export { Carousel } from './Carousel'
export { Calendar } from './Calendar'
export type { CalendarProps } from '../../shared/Calendar'
export { Combobox } from './Combobox'
export type { ComboboxProps, ComboboxOption } from '../../shared/Combobox'
export { Dynamic } from './Dynamic'
export type { DynamicProps } from '../../shared/Dynamic'
export { NavigationMenu } from './NavigationMenu'
export type { NavigationMenuProps, NavigationMenuItem, NavigationMenuLink, NavigationMenuGroup } from '../../shared/NavigationMenu'
export { Tree } from './Tree'
export type { TreeProps, TreeNode } from '../../shared/Tree'
export { Popover } from './Popover'
export type { PopoverProps } from '../../shared/Popover'
export { Tooltip } from './Tooltip'
export type { TooltipProps } from '../../shared/Tooltip'
export { HoverCard } from './HoverCard'
export type { HoverCardProps } from '../../shared/HoverCard'
export { Menu } from './Menu'
export type { MenuProps, MenuItem } from '../../shared/Menu'
export { FloatingPanel } from './FloatingPanel'
export type { FloatingPanelProps } from '../../shared/FloatingPanel'
export { Toast } from './Toast'
export type { ToastProps, ToastController, ToastMessage } from '../../shared/Toast'
export { Tour } from './Tour'
export type { TourProps, TourStep, TourOutcome } from '../../shared/Tour'
export { createToastController } from '../../shared/Toast'
export { Clipboard } from './Clipboard'
export type { ClipboardProps } from '../../shared/Clipboard'
export { Edit } from './Edit'
export type { EditProps } from '../../shared/Edit'
export { QRCode } from './QRCode'
export type { QRCodeProps } from '../../shared/QRCode'
export { ToggleGroup } from './ToggleGroup'
export type { ToggleGroupProps, ToggleGroupItem } from '../../shared/ToggleGroup'
export { ColorPicker } from './ColorPicker'
export type { ColorPickerProps } from '../../shared/ColorPicker'
export { Signature } from './Signature'
export type { SignatureProps } from '../../shared/Signature'
export { Timer } from './Timer'
export type { TimerProps } from '../../shared/Timer'
