import type { Preset } from '@destyler-ui/system'
/** Compose after presetDefault for dense interfaces. Keeps the same component APIs. */
export function presetCompact(): Preset {
  return {
    name:'destyler-compact',
    theme:{tokens:{
      sizes:{control:{sm:'28px',md:'36px',lg:'44px'},indicator:{sm:'12px',md:'18px',lg:'24px'},checkRow:{sm:'20px',md:'28px',lg:'40px'}},
      spacing:{xs:'2px',sm:'6px',md:'8px',lg:'12px'},
      radii:{sm:'3px',md:'6px'},
      fontSizes:{sm:'12px',md:'14px',lg:'16px'},
    }},
  }
}
