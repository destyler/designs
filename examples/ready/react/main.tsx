import { createRoot } from 'react-dom/client';
import { Demo } from './Demo';
import 'virtual:destyler.css';
import '../demo.css';
for(const id of ['default','dark']) createRoot(document.getElementById(id)!).render(<Demo/>);
