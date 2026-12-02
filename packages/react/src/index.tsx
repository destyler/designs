'use client'

import { resolveFieldApi, resolveSingleSelection, toSingleSelection, resolveRootApi, attachRootRef, attachNativeRef, resolveSlotClass, resolveRecipeApi } from '../../shared/component-api';
import { validateAccessibleText } from '../../shared/accessible-text';
import { validateSelectOptions } from '../../shared/select-options';
import { useState, useId, useRef, useEffect, type ReactNode } from 'react';
import { Checkbox as C, Select as S, Dialog as D, createListCollection, useFieldContext, useSelectContext } from '@destyler-kit/react';
import type { CheckboxProps, SelectProps, DialogProps, Option } from '../../shared/types';
export function Checkbox(props: CheckboxProps) {
 validateAccessibleText(props.label, 'Checkbox', 'label');
 const [local, setLocal] = useState(props.defaultChecked ?? false);
 const descriptionId=useId(); const errorId=useId(), field=useFieldContext(), container=useRef<HTMLDivElement>(null);
 const root=resolveRootApi(props.rootProps); useEffect(()=>attachRootRef(props.rootRef, container.current),[props.rootRef]);useEffect(()=>attachNativeRef('checkbox',props.inputRef,container.current),[props.inputRef]);
 const api=resolveFieldApi(props,{description:descriptionId,error:errorId},field); const describedBy=api.accessibility.describedBy;
 useEffect(()=>{container.current?.querySelector('input')?.setCustomValidity(props.error ?? '');},[props.error]);
 return <div ref={container} className={root.className} {...root.attributes} {...resolveRecipeApi('checkbox',props)}><C.Root className={resolveSlotClass(props.slotProps,'root')} {...api.behavior} checked={props.checked ?? local} onCheckedChange={d => { const value=d.checked === true; setLocal(value); props.onCheckedChange?.(value); }}><C.Control className={resolveSlotClass(props.slotProps,'control')} aria-describedby={describedBy}><C.Indicator className={resolveSlotClass(props.slotProps,'indicator')}><span aria-hidden="true">✓</span></C.Indicator></C.Control><C.Label className={resolveSlotClass(props.slotProps,'label')}>{props.label}</C.Label><C.HiddenInput aria-describedby={describedBy} /></C.Root>{api.text.hasDescription && <p id={descriptionId} className={resolveSlotClass(props.slotProps,'description','rd-description')}>{props.description}</p>}{props.error && <p id={errorId} className={resolveSlotClass(props.slotProps,'error','rd-error')}>{props.error}</p>}</div>;
}
// Preserve the primitive's requested reset baseline, but serialize only available options.
function HiddenSelect({value,options,describedBy}:{value:string;options:Option[];describedBy?:string}) {
 const api=useSelectContext(),field=useFieldContext(),element=useRef<HTMLSelectElement>(null);
 // Reconcile after each primitive snapshot commits, including its native selection writes.
 useEffect(()=>{const select=element.current;if(select?.isConnected){for(const option of select.options)option.selected=option.value===value;select.value=value;}},[api,value,options]);
 return <select ref={element} {...api.getHiddenSelectProps()} defaultValue={value} aria-describedby={describedBy ?? field?.ariaDescribedby}>{!value && <option value="" />}{options.map(item=><option key={item.value} value={item.value} disabled={item.disabled}>{item.label}</option>)}</select>;
}
export function Select(props: SelectProps) {
 validateAccessibleText(props.label, 'Select', 'label');
 validateAccessibleText(props.emptyMessage ?? 'No options available', 'Select', 'emptyMessage');
 const [local,setLocal]=useState(props.defaultValue ?? ''); const requested=props.value ?? local;
 // Retain the requested key while async/missing options render an actual empty selection.
 const selection=resolveSingleSelection(requested,props.options);const value=selection.visibleValue;
 const descriptionId=useId(); const emptyId=useId(); const errorId=useId(), field=useFieldContext();
 const api=resolveFieldApi(props,{description:descriptionId,error:errorId,empty:emptyId},field,props.options.length===0); const describedBy=api.accessibility.describedBy;
 const container=useRef<HTMLDivElement>(null); const root=resolveRootApi(props.rootProps);useEffect(()=>attachRootRef(props.rootRef,container.current),[props.rootRef]);useEffect(()=>attachNativeRef('select',props.triggerRef,container.current),[props.triggerRef]); const current=useRef(value);current.current=value;
 useEffect(()=>{container.current?.querySelector('select')?.setCustomValidity(props.error ?? '');},[props.error]);
 const sync=()=>{const input=container.current?.querySelector('select');if(input?.isConnected){for(const option of input.options)option.toggleAttribute('selected',option.value===current.current);input.value=current.current;}};
 useEffect(()=>{
  // The primitive can populate hidden options after this adapter's effect.
  const observer=new MutationObserver(sync);
  const target=container.current?.querySelector('select') ?? container.current;
  if(target)observer.observe(target,{childList:true,subtree:true});
  const timer=setTimeout(sync,0);
  return ()=>{clearTimeout(timer);observer.disconnect();};
 },[value,props.options]);
 const collection=createListCollection({items:validateSelectOptions(props.options)});
 return <div ref={container} className={root.className} {...root.attributes} {...resolveRecipeApi('select',props)}><S.Root className={resolveSlotClass(props.slotProps,'root')} {...api.behavior} collection={collection} value={selection.primitiveValue} onValueChange={d=>{const next=toSingleSelection(d.value);setLocal(next);props.onValueChange?.(next);setTimeout(sync,0);}}><S.Label className={resolveSlotClass(props.slotProps,'label')}>{props.label}</S.Label><S.Control className={resolveSlotClass(props.slotProps,'control')}><S.Trigger className={resolveSlotClass(props.slotProps,'trigger')} data-placeholder-shown={value ? undefined : ''} aria-describedby={describedBy} aria-required={api.accessibility.required}><S.ValueText className={resolveSlotClass(props.slotProps,'valueText')}><span>{props.options.find(option=>option.value===value)?.label ?? props.placeholder ?? 'Choose an option'}</span></S.ValueText><S.Indicator className={resolveSlotClass(props.slotProps,'indicator')}><span aria-hidden="true">⌄</span></S.Indicator></S.Trigger></S.Control>{api.text.hasDescription && <p id={descriptionId} className={resolveSlotClass(props.slotProps,'description','rd-description')}>{props.description}</p>}{props.options.length===0 && <p className={resolveSlotClass(props.slotProps,'empty','rd-empty')} id={emptyId}>{props.emptyMessage ?? 'No options available'}</p>}<S.Positioner className={resolveSlotClass(props.slotProps,'positioner')}><S.Content className={resolveSlotClass(props.slotProps,'content')}>{props.options.map(option=><S.Item className={resolveSlotClass(props.slotProps,'item')} key={option.value} item={option}><S.ItemText className={resolveSlotClass(props.slotProps,'itemText')}>{option.label}</S.ItemText><S.ItemIndicator className={resolveSlotClass(props.slotProps,'itemIndicator')}><span aria-hidden="true">✓</span></S.ItemIndicator></S.Item>)}</S.Content></S.Positioner><HiddenSelect value={value} options={props.options} describedBy={describedBy} /></S.Root>{props.error && <p id={errorId} className={resolveSlotClass(props.slotProps,'error','rd-error')}>{props.error}</p>}</div>;
}
// Own the optional description link: the primitive only detects its presence when opening.
export function Dialog(props: DialogProps & { children?: ReactNode }) {
 validateAccessibleText(props.trigger, 'Dialog', 'trigger');
 validateAccessibleText(props.title, 'Dialog', 'title');
 validateAccessibleText(props.closeLabel ?? 'Close', 'Dialog', 'closeLabel');
 const [local,setLocal]=useState(props.defaultOpen ?? false); const descriptionId=useId(); const container=useRef<HTMLDivElement>(null); const root=resolveRootApi(props.rootProps);useEffect(()=>attachRootRef(props.rootRef,container.current),[props.rootRef]);useEffect(()=>attachNativeRef('dialog',props.triggerRef,container.current),[props.triggerRef]);
 return <div ref={container} className={root.className} {...root.attributes} {...resolveRecipeApi('dialog',props)}><D.Root open={props.open ?? local} onOpenChange={d=>{setLocal(d.open);props.onOpenChange?.(d.open);}}><D.Trigger className={resolveSlotClass(props.slotProps,'trigger','rd-button')}>{props.trigger}</D.Trigger><D.Backdrop className={resolveSlotClass(props.slotProps,'backdrop')} /><D.Positioner className={resolveSlotClass(props.slotProps,'positioner')}><D.Content className={resolveSlotClass(props.slotProps,'content')} aria-describedby={props.description ? descriptionId : undefined}><D.Title className={resolveSlotClass(props.slotProps,'title')}>{props.title}</D.Title>{props.description && <D.Description className={resolveSlotClass(props.slotProps,'description')} id={descriptionId}>{props.description}</D.Description>}<div className={resolveSlotClass(props.slotProps,'body','rd-dialog-body')}>{props.children}</div><D.CloseTrigger className={resolveSlotClass(props.slotProps,'closeTrigger','rd-button')}>{props.closeLabel ?? 'Close'}</D.CloseTrigger></D.Content></D.Positioner></D.Root></div>;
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
