import { createApp } from 'vue'
import Demo from './Demo.vue'
import 'virtual:destyler.css'
import '../demo.css'
for (const id of ['default', 'dark']) {
  const app = createApp(Demo)
  app.config.idPrefix = `ready-${id}`
  app.mount(document.getElementById(id)!)
}
