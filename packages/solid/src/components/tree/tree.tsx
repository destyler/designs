import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref'
import { createMemo, For, Show, createEffect, onCleanup, untrack } from 'solid-js'
import { Tree as Primitive, createTreeCollection } from '@destyler-kit/solid/tree'
import { treeLabel, treeModel, treeState } from './model'
import type { TreeNode, TreeProps } from './types'

export type { TreeNode, TreeProps } from './types'

function Node(props: { node: TreeNode; indexPath: number[]; slotProps: TreeProps["slotProps"] }) {
  return <Primitive.NodeProvider node={props.node} indexPath={props.indexPath}>
    <Show when={props.node.children?.length} fallback={<Primitive.Item class={resolveSlotClass(props.slotProps, 'item')}>
      <Primitive.ItemText class={resolveSlotClass(props.slotProps, 'itemText')}>{props.node.label}</Primitive.ItemText><Primitive.ItemIndicator class={resolveSlotClass(props.slotProps, 'itemIndicator')}>✓</Primitive.ItemIndicator>
    </Primitive.Item>}>
      <Primitive.Branch class={resolveSlotClass(props.slotProps, 'branch')} aria-label={props.node.label}>
        <Primitive.BranchControl class={resolveSlotClass(props.slotProps, 'branchControl')} aria-label={props.node.label}>
          <Primitive.BranchTrigger class={resolveSlotClass(props.slotProps, 'branchTrigger')} aria-hidden="true"><Primitive.BranchIndicator class={resolveSlotClass(props.slotProps, 'branchIndicator')}>›</Primitive.BranchIndicator></Primitive.BranchTrigger>
          <Primitive.BranchText class={resolveSlotClass(props.slotProps, 'branchText')}>{props.node.label}</Primitive.BranchText>
        </Primitive.BranchControl>
        <Primitive.BranchContent class={resolveSlotClass(props.slotProps, 'branchContent')}>
          <For each={props.node.children}>{(child, index) => <Node slotProps={props.slotProps} node={child} indexPath={[...props.indexPath, index()]} />}</For>
        </Primitive.BranchContent>
      </Primitive.Branch>
    </Show>
  </Primitive.NodeProvider>
}

export function Tree(props: TreeProps) {
  const model = createMemo(() => treeModel(props.items))
  const collection = createMemo(() => createTreeCollection({ rootNode: model().rootNode }))
  let wrapper: HTMLDivElement | undefined
  const readyRoot = createMemo(() => resolveRootApi(props.rootProps,'rd-component rd-tree'))
  createEffect(() => { const callback = props.rootRef; const cleanup = untrack(() => attachRootRef(callback, wrapper)); if (cleanup) onCleanup(cleanup) })
  return <div ref={wrapper} class={readyRoot().className} {...readyRoot().attributes} {...resolveRecipeApi("tree", props)}>
    <Primitive.Root class={resolveSlotClass(props.slotProps, 'root')} collection={collection()} selectionMode="single" expandOnClick={props.expandOnClickNode ?? false}
      expandedValue={treeState(props.expandedValue, model().branches, 'expanded')}
      defaultExpandedValue={props.expandedValue === undefined ? treeState(props.defaultExpandedValue, model().branches, 'expanded') : undefined}
      selectedValue={treeState(props.selectedValue, model().selectable, 'selected')}
      defaultSelectedValue={props.selectedValue === undefined ? treeState(props.defaultSelectedValue, model().selectable, 'selected') : undefined}
      onExpandedChange={event => props.onExpandedChange?.([...event.expandedValue])}
      onSelectionChange={event => props.onSelectionChange?.([...event.selectedValue])}>
      <Primitive.Label class={resolveSlotClass(props.slotProps, 'label')}>{treeLabel(props.label)}</Primitive.Label>
      <Primitive.Tree class={resolveSlotClass(props.slotProps, 'tree')}>
        <For each={props.items}>{(node, index) => <Node slotProps={props.slotProps} node={node} indexPath={[index()]} />}</For>
      </Primitive.Tree>
    </Primitive.Root>
  </div>
}
