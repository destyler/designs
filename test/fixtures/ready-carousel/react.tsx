import { createRoot } from 'react-dom/client'
import { Carousel } from '../../../artifacts/ready-source/react/components/carousel/carousel'
import { items, record } from './state'

createRoot(document.querySelector('#app')!).render(<main>
  <Carousel dots label="Stories" items={items} onPageChange={record} renderSlide={(item, index) => <a href={`#item-${index}`}>{item.content}</a>} />
  <Carousel label="Single" items={items.slice(0, 1)} />
  <Carousel label="Empty" items={[]} />
  <output data-pages />
</main>)
