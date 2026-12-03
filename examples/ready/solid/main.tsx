import { render } from 'solid-js/web';
import { Demo } from './Demo';
import 'virtual:destyler.css';
import '../demo.css';
for(const id of ['default','dark']) render(()=> <Demo/>,document.getElementById(id)!);
