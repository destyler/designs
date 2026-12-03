import { render } from 'solid-js/web'
import { Toast } from '../../../artifacts/ready-source/solid/components/toast/toast'
import { controller, expose } from './state'

expose(render(() => <main><button id="outside" type="button">Outside</button>
  <Toast controller={controller} label="Activity" /><button id="after" type="button">After</button></main>, document.querySelector('#app')!))
