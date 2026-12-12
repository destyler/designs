<script lang="ts">
  import { untrack } from 'svelte'
  import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract.js'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref.js'
  import { Tree as Primitive, createTreeCollection } from '@destyler-kit/svelte/tree'
  import { treeLabel, treeModel, treeState } from './model.js'
  import type { TreeNode, TreeProps } from './types.js'

  let { label, items, expandOnClickNode, expandedValue, defaultExpandedValue, selectedValue, defaultSelectedValue,
    onExpandedChange, onSelectionChange, slotProps, rootProps, rootRef, size }: TreeProps = $props()
  const model = $derived(treeModel(items))
  const collection = $derived(createTreeCollection({ rootNode: model.rootNode }))
  let element: HTMLDivElement
  const readyRoot=$derived(resolveRootApi(rootProps,'rd-component rd-tree'))
  $effect(()=>{const callback=rootRef,node=element;return untrack(()=>attachRootRef(callback,node))})
</script>

{#snippet renderNode(node: TreeNode, indexPath: number[])}
  <Primitive.NodeProvider {node} {indexPath}>
    {#if node.children?.length}
      <Primitive.Branch class={resolveSlotClass(slotProps, 'branch')} aria-label={node.label}>
        <Primitive.BranchControl class={resolveSlotClass(slotProps, 'branchControl')} aria-label={node.label}>
          <Primitive.BranchTrigger class={resolveSlotClass(slotProps, 'branchTrigger')} aria-hidden="true"><Primitive.BranchIndicator class={resolveSlotClass(slotProps, 'branchIndicator')}>›</Primitive.BranchIndicator></Primitive.BranchTrigger>
          <Primitive.BranchText class={resolveSlotClass(slotProps, 'branchText')}>{node.label}</Primitive.BranchText>
        </Primitive.BranchControl>
        <Primitive.BranchContent class={resolveSlotClass(slotProps, 'branchContent')}>
          {#each node.children as child, index (child.value)}
            {@render renderNode(child, [...indexPath, index])}
          {/each}
        </Primitive.BranchContent>
      </Primitive.Branch>
    {:else}
      <Primitive.Item class={resolveSlotClass(slotProps, 'item')}><Primitive.ItemText class={resolveSlotClass(slotProps, 'itemText')}>{node.label}</Primitive.ItemText><Primitive.ItemIndicator class={resolveSlotClass(slotProps, 'itemIndicator')}>✓</Primitive.ItemIndicator></Primitive.Item>
    {/if}
  </Primitive.NodeProvider>
{/snippet}

<div bind:this={element} class={readyRoot.className} {...readyRoot.attributes} {...resolveRecipeApi("tree", { size })}>
  <Primitive.Root class={resolveSlotClass(slotProps, 'root')} {collection} selectionMode="single" expandOnClick={expandOnClickNode ?? false}
    expandedValue={treeState(expandedValue, model.branches, 'expanded')}
    defaultExpandedValue={expandedValue === undefined ? treeState(defaultExpandedValue, model.branches, 'expanded') : undefined}
    selectedValue={treeState(selectedValue, model.selectable, 'selected')}
    defaultSelectedValue={selectedValue === undefined ? treeState(defaultSelectedValue, model.selectable, 'selected') : undefined}
    onExpandedChange={event => onExpandedChange?.([...event.expandedValue])}
    onSelectionChange={event => onSelectionChange?.([...event.selectedValue])}>
    <Primitive.Label class={resolveSlotClass(slotProps, 'label')}>{treeLabel(label)}</Primitive.Label>
    <Primitive.Tree class={resolveSlotClass(slotProps, 'tree')}>
      {#each items as node, index (node.value)}{@render renderNode(node, [index])}{/each}
    </Primitive.Tree>
  </Primitive.Root>
</div>
