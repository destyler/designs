import { useEffect, useMemo, useRef } from 'react'
import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref'
import { Tree as Primitive, createTreeCollection } from '@destyler-kit/react'
import { treeLabel, treeModel, treeState } from './model'
import type { TreeNode, TreeProps } from './types'

export type { TreeNode, TreeProps } from './types'

function Node({ node, indexPath, slotProps }: { node: TreeNode; indexPath: number[]; slotProps: TreeProps["slotProps"] }) {
  return <Primitive.NodeProvider node={node} indexPath={indexPath}>
    {node.children?.length ? <Primitive.Branch className={resolveSlotClass(slotProps, 'branch')} aria-label={node.label}>
      <Primitive.BranchControl className={resolveSlotClass(slotProps, 'branchControl')} aria-label={node.label}>
        <Primitive.BranchTrigger className={resolveSlotClass(slotProps, 'branchTrigger')} aria-hidden="true"><Primitive.BranchIndicator className={resolveSlotClass(slotProps, 'branchIndicator')}>›</Primitive.BranchIndicator></Primitive.BranchTrigger>
        <Primitive.BranchText className={resolveSlotClass(slotProps, 'branchText')}>{node.label}</Primitive.BranchText>
      </Primitive.BranchControl>
      <Primitive.BranchContent className={resolveSlotClass(slotProps, 'branchContent')}>
        {node.children.map((child, index) => <Node slotProps={slotProps} key={child.value} node={child} indexPath={[...indexPath, index]} />)}
      </Primitive.BranchContent>
    </Primitive.Branch> : <Primitive.Item className={resolveSlotClass(slotProps, 'item')}>
      <Primitive.ItemText className={resolveSlotClass(slotProps, 'itemText')}>{node.label}</Primitive.ItemText><Primitive.ItemIndicator className={resolveSlotClass(slotProps, 'itemIndicator')}>✓</Primitive.ItemIndicator>
    </Primitive.Item>}
  </Primitive.NodeProvider>
}

export function Tree(props: TreeProps) {
  const label = treeLabel(props.label)
  const model = useMemo(() => treeModel(props.items), [props.items])
  const collection = useMemo(() => createTreeCollection({ rootNode: model.rootNode }), [model])
  const wrapper = useRef<HTMLDivElement>(null)
  const readyRoot = resolveRootApi(props.rootProps,'rd-component rd-tree')
  useEffect(() => attachRootRef(props.rootRef, wrapper.current), [props.rootRef])
  return <div ref={wrapper} className={readyRoot.className} {...readyRoot.attributes} {...resolveRecipeApi("tree", props)}>
    <Primitive.Root className={resolveSlotClass(props.slotProps, 'root')} collection={collection} selectionMode="single" expandOnClick={props.expandOnClickNode ?? false}
      expandedValue={treeState(props.expandedValue, model.branches, 'expanded')}
      defaultExpandedValue={props.expandedValue === undefined ? treeState(props.defaultExpandedValue, model.branches, 'expanded') : undefined}
      selectedValue={treeState(props.selectedValue, model.selectable, 'selected')}
      defaultSelectedValue={props.selectedValue === undefined ? treeState(props.defaultSelectedValue, model.selectable, 'selected') : undefined}
      onExpandedChange={event => props.onExpandedChange?.([...event.expandedValue])}
      onSelectionChange={event => props.onSelectionChange?.([...event.selectedValue])}>
      <Primitive.Label className={resolveSlotClass(props.slotProps, 'label')}>{label}</Primitive.Label>
      <Primitive.Tree className={resolveSlotClass(props.slotProps, 'tree')}>
        {props.items.map((node, index) => <Node slotProps={props.slotProps} key={node.value} node={node} indexPath={[index]} />)}
      </Primitive.Tree>
    </Primitive.Root>
  </div>
}
