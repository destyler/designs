<script lang="ts">
  import Toast from '../../../artifacts/ready-source/svelte/components/toast/toast.svelte'
  import { controller } from './state'
</script>

<main><button id="outside" type="button">Outside</button>
  <Toast {controller} label="Activity" /><button id="after" type="button">After</button></main>
