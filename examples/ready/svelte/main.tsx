import { mount } from 'svelte'
import Demo from './Demo.svelte'
import 'virtual:destyler.css'
import '../demo.css'
for (const id of ['default', 'dark']) mount(Demo, { target: document.getElementById(id)! })
