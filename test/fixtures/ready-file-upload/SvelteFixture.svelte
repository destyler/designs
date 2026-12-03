<script lang="ts">
  import FileUpload from '../../../artifacts/ready-source/svelte/components/file-upload/file-upload.svelte'
  import { record } from './state'
</script>

<form>
  <FileUpload label="Attachments" accept={['.txt']} maxFiles={2} maxFileSize={8} onFilesChange={record} />
  <FileUpload label="Locked" triggerLabel="Add file" disabled />
  <output data-files />
</form>
