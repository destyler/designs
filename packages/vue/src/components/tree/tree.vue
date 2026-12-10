<script setup lang="ts">
import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref'
import { computed, defineComponent, h, ref, watch } from 'vue'
import { Tree as Primitive, createTreeCollection } from '@destyler-kit/vue'
import { treeLabel, treeModel, treeState } from './model'
import type { PropType } from 'vue'
import type { TreeNode, TreeProps } from './types'

const props = defineProps<Omit<TreeProps, 'onExpandedChange' | 'onSelectionChange'>>()
const emit = defineEmits<{
  'update:expandedValue': [value: string[]]
  'update:selectedValue': [value: string[]]
  expandedChange: [value: string[]]
  selectionChange: [value: string[]]
}>()
const model = computed(() => treeModel(props.items))
const collection = computed(() => createTreeCollection({ rootNode: model.value.rootNode }))
function expand(event: { expandedValue: string[] }) {
  emit('update:expandedValue', [...event.expandedValue])
  emit('expandedChange', [...event.expandedValue])
}
function select(event: { selectedValue: string[] }) {
  emit('update:selectedValue', [...event.selectedValue])
  emit('selectionChange', [...event.selectedValue])
}

const Node = defineComponent({
  props: {
    node: { type: Object as PropType<TreeNode>, required: true },
    indexPath: { type: Array as PropType<number[]>, required: true },
  },
  setup(local) {
    return () => h(Primitive.NodeProvider, { node: local.node, indexPath: local.indexPath }, {
      default: () => local.node.children?.length
        ? h(Primitive.Branch, { class: resolveSlotClass(props.slotProps, 'branch'), 'aria-label': local.node.label }, { default: () => [
          h(Primitive.BranchControl, { class: resolveSlotClass(props.slotProps, 'branchControl'), 'aria-label': local.node.label }, { default: () => [
            h(Primitive.BranchTrigger, { class: resolveSlotClass(props.slotProps, 'branchTrigger'), 'aria-hidden': 'true' }, { default: () => h(Primitive.BranchIndicator, { class: resolveSlotClass(props.slotProps, 'branchIndicator') }, () => '›') }),
            h(Primitive.BranchText, { class: resolveSlotClass(props.slotProps, 'branchText') }, () => local.node.label),
          ] }),
          h(Primitive.BranchContent, { class: resolveSlotClass(props.slotProps, 'branchContent') }, () => local.node.children?.map(
            (child, index) => h(Node, { key: child.value, node: child, indexPath: [...local.indexPath, index] }),
          )),
        ] })
        : h(Primitive.Item, { class: resolveSlotClass(props.slotProps, 'item') }, () => [
          h(Primitive.ItemText, { class: resolveSlotClass(props.slotProps, 'itemText') }, () => local.node.label),
          h(Primitive.ItemIndicator, { class: resolveSlotClass(props.slotProps, 'itemIndicator') }, () => '✓'),
        ]),
    })
  },
})
const element = ref<HTMLDivElement>()
const readyRoot = computed(() => resolveRootApi(props.rootProps,'rd-component rd-tree'))
watch([()=>props.rootRef,element],([callback,node],_,onCleanup)=>{const cleanup=attachRootRef(callback,node);if(cleanup)onCleanup(cleanup)},{flush:'post'})
</script>

<template>
  <div ref="element" :class="readyRoot.className" v-bind="{ ...readyRoot.attributes, ...resolveRecipeApi('tree', props) }">
    <Primitive.Root :class="resolveSlotClass(props.slotProps, 'root')" :collection="collection" selection-mode="single" :expand-on-click="expandOnClickNode ?? false"
      :expanded-value="treeState(expandedValue, model.branches, 'expanded')"
      :default-expanded-value="expandedValue === undefined ? treeState(defaultExpandedValue, model.branches, 'expanded') : undefined"
      :selected-value="treeState(selectedValue, model.selectable, 'selected')"
      :default-selected-value="selectedValue === undefined ? treeState(defaultSelectedValue, model.selectable, 'selected') : undefined"
      @expanded-change="expand" @selection-change="select">
      <Primitive.Label :class="resolveSlotClass(props.slotProps, 'label')">{{ treeLabel(label) }}</Primitive.Label>
      <Primitive.Tree :class="resolveSlotClass(props.slotProps, 'tree')">
        <Node v-for="(node, index) in items" :key="node.value" :node="node" :index-path="[index]" />
      </Primitive.Tree>
    </Primitive.Root>
  </div>
</template>
