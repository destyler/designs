import { render } from 'solid-js/web'
import { NavigationMenu } from '../../../artifacts/ready-source/solid/components/navigation-menu/navigation-menu'
import { items, record } from './state'

render(() => <main>
  <NavigationMenu label="Main navigation" items={items} onValueChange={record} />
  <button type="button" id="outside">Outside nav</button>
  <output data-values />
</main>, document.querySelector('#app')!)
