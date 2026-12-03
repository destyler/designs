<script setup lang="ts">
import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { computed, ref, useId, watch } from 'vue';
import { useSignature } from '@destyler-kit/vue';
import { createSignatureSession, signatureClearButton, signatureDrawing, signatureHint, signatureLabels, signatureStatus, signatureSurface } from './model'
import type { SignatureProps } from './types';

defineOptions({ inheritAttrs: false });
const props = defineProps<Omit<SignatureProps, 'onPathsChange'>>();
const emit = defineEmits<{ pathsChange: [paths: readonly string[]] }>();
const session = createSignatureSession();
const paths = ref<string[]>([]);
const hint = useId();
const translations = computed(() => signatureLabels(props.label));
const api = useSignature({ drawing: signatureDrawing, get disabled() { return props.disabled; },
  get translations() { return translations.value; },
  onDrawEnd: ({ paths: actual }) => session.done(actual, next => { paths.value = next; emit('pathsChange', [...next]); }) });
watch(() => props.disabled, value => { if (value) session.abort(api.value.clear); });
const labelId = computed(() => api.value.getLabelProps().id);
function onDown(event: PointerEvent) {
  if (event.currentTarget instanceof HTMLDivElement) {
    session.down(event as PointerEvent & { currentTarget: HTMLDivElement }, props.disabled);
  }
}
</script>

<template>
  <div v-bind="{ ...api.getRootProps(), ...resolveRecipeApi('signature', { size: props.size }) }" :class="resolveSlotClass(props.slotProps, 'root', 'rd-component rd-signature')" role="group" :aria-labelledby="labelId" :aria-describedby="hint">
    <span :class="resolveSlotClass(props.slotProps, 'label')" :id="labelId" data-scope="signature" data-part="label">{{ label }}</span>
    <p :id="hint" :class="resolveSlotClass(props.slotProps, 'hint', 'rd-signature-hint')">{{ signatureHint }}</p>
    <div :class="resolveSlotClass(props.slotProps, 'control')" v-bind="signatureSurface(api.getControlProps())" aria-hidden="true"
      @pointerdown.capture="onDown" @pointerup.capture="session.up($event.pointerId)"
      @pointercancel.capture="session.abort(api.clear, $event.pointerId)"
      @lostpointercapture="session.abort(api.clear, $event.pointerId)" @contextmenu.capture="session.abort(api.clear)">
      <span :class="resolveSlotClass(props.slotProps, 'guide')" v-bind="api.getGuideProps()" />
      <svg :class="resolveSlotClass(props.slotProps, 'segment')" v-bind="api.getSegmentProps()">
        <path :class="resolveSlotClass(props.slotProps, 'segmentPath')" v-for="(path, index) in paths" :key="index" v-bind="api.getSegmentPathProps({ path })" />
        <path :class="resolveSlotClass(props.slotProps, 'segmentPath')" v-if="api.currentPath" v-bind="api.getSegmentPathProps({ path: api.currentPath })" data-draft="" />
      </svg>
    </div>
    <div :class="resolveSlotClass(props.slotProps, 'actions', 'rd-signature-actions')">
      <p :class="resolveSlotClass(props.slotProps, 'status')" data-rd-slot="signature-status" role="status">{{ signatureStatus(paths.length) }}</p>
      <button :class="resolveSlotClass(props.slotProps, 'clearTrigger')" v-bind="signatureClearButton(api.getClearTriggerProps())" @click="session.clear(api.clear, $event.currentTarget as HTMLButtonElement)">Clear</button>
    </div>
  </div>
</template>
