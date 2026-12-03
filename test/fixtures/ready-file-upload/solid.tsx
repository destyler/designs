import { render } from 'solid-js/web'
import { FileUpload } from '../../../artifacts/ready-source/solid/components/file-upload/file-upload'
import { record } from './state'

render(() => <form>
  <FileUpload label="Attachments" accept={['.txt']} maxFiles={2} maxFileSize={8} onFilesChange={record} />
  <FileUpload label="Locked" triggerLabel="Add file" disabled />
  <output data-files />
</form>, document.querySelector('#app')!)
