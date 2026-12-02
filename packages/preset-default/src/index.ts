import type { Preset } from '@destyler-ui/system'
/** All visual decisions are in the preset, not the adapters. */
export function presetDefault(): Preset {
  return {
    name:'destyler-default',
    theme:{
      tokens:{
        colors:{white:'#fff',ink:'#172033',muted:'#536176',border:'#7b8799',blue:'#3155d9',night:'#1c3029',nightText:'#edf9ed',nightMuted:'#adccba',nightBorder:'#648b78',lime:'#c8f078',nightAccentText:'#172614'},
        sizes:{control:{sm:'32px',md:'42px',lg:'52px'},indicator:{sm:'14px',md:'22px',lg:'28px'},checkRow:{sm:'24px',md:'32px',lg:'44px'}},
        spacing:{1:'4px',2:'8px',3:'12px',4:'16px',xs:'4px',sm:'8px',md:'12px',lg:'16px'},
        radii:{sm:'5px',md:'10px'},
        fonts:{body:'Inter,ui-sans-serif,system-ui,sans-serif'},
        fontSizes:{sm:'14px',md:'16px',lg:'18px'},
        fontWeights:{normal:400,medium:500,semibold:600,bold:700},
        lineHeights:{tight:1.2,normal:1.5,relaxed:1.75},
        zIndex:{dropdown:20,overlay:40,modal:50,toast:60},
        durations:{fast:'120ms',normal:'200ms',slow:'300ms'},
        easings:{standard:'cubic-bezier(.2,0,.2,1)' },
        opacity:{disabled:0.5,muted:0.7},
        borderWidths:{thin:'1px',medium:'2px'},
        aspectRatios:{square:'1 / 1',video:'16 / 9'},
        shadows:{overlay:'0 12px 32px #17203326'},
      },
      semanticTokens:{colors:{surface:'{colors.white}',foreground:'{colors.ink}',secondary:'{colors.muted}',outline:'{colors.border}',primary:'{colors.blue}',onPrimary:'{colors.white}'}},
      modes:{midnight:{colors:{surface:'{colors.night}',foreground:'{colors.nightText}',secondary:'{colors.nightMuted}',outline:'{colors.nightBorder}',primary:'{colors.lime}',onPrimary:'{colors.nightAccentText}'}}},
      breakpoints:{sm:'640px',md:'768px',lg:'1024px',wide:'768px'},
      textStyles:{helper:{color:'{colors.secondary}',fontSize:'{fontSizes.sm}',lineHeight:1.5}},
      slotRecipes:{
        select:{
          slots:['root','control','trigger','valueText','indicator','label','positioner','content','item','itemText','itemIndicator','description','empty','error'],
          base:{
            root:{display:'grid',gap:'sm',fontFamily:'{fonts.body}',color:'foreground'},
            trigger:{boxSizing:'border-box',font:'inherit',display:'flex',alignItems:'center',justifyContent:'space-between',gap:'md',width:'100%',border:'1px solid {colors.outline}',rounded:'md',bg:'surface',color:'foreground',cursor:'pointer',_disabled:{opacity:0.5,cursor:'not-allowed'},_focusVisible:{outline:'3px solid {colors.primary}',outlineOffset:'3px'}},
            label:{fontWeight:'medium'},
            content:{zIndex:'dropdown',boxSizing:'border-box',minWidth:'var(--reference-width)',maxHeight:'min(20rem,var(--available-height,20rem))',overflowY:'auto',overscrollBehavior:'contain',padding:'6px',border:'1px solid {colors.outline}',rounded:'md',bg:'surface',color:'foreground',boxShadow:'{shadows.overlay}'},
            item:{display:'flex',justifyContent:'space-between',gap:'md',rounded:'sm',cursor:'pointer',_highlighted:{bg:'primary',color:'onPrimary'},_disabled:{opacity:0.4,cursor:'not-allowed'}},
            description:{textStyle:'helper',margin:0},empty:{textStyle:'helper',margin:0},error:{textStyle:'helper',marginBlockStart:'8px'},
          },
          variants:{size:{
            sm:{trigger:{minH:'control.sm',padding:'4px 10px',fontSize:'{fontSizes.sm}'},item:{padding:'4px 8px'}},
            md:{trigger:{minH:'control.md',padding:'8px 14px',fontSize:'{fontSizes.md}'},item:{padding:'10px'}},
            lg:{trigger:{minH:'control.lg',padding:'12px 16px',fontSize:'{fontSizes.lg}'},item:{padding:'12px'}},
          }},defaultVariants:{size:'md'},
        },
        checkbox:{
          slots:['root','control','indicator','label','description','error'],
          base:{
            root:{position:'relative',display:'flex',alignItems:'center',gap:'md',fontFamily:'{fonts.body}',color:'foreground',_disabled:{opacity:0.5,cursor:'not-allowed'},_inputFocus:{outline:'3px solid {colors.primary}',outlineOffset:'3px'}},
            control:{boxSizing:'border-box',display:'grid',placeItems:'center',flex:'none',border:'1px solid {colors.outline}',rounded:'sm',bg:'surface',_checked:{bg:'primary',color:'onPrimary',borderColor:'{colors.primary}'}},
            description:{textStyle:'helper',marginBlockStart:'8px'},error:{textStyle:'helper',marginBlockStart:'8px'},
          },
          variants:{size:{
            sm:{root:{minHeight:'{sizes.checkRow.sm}'},control:{width:'{sizes.indicator.sm}',height:'{sizes.indicator.sm}',fontSize:'10px'},label:{fontSize:'{fontSizes.sm}'}},
            md:{root:{minHeight:'{sizes.checkRow.md}'},control:{width:'{sizes.indicator.md}',height:'{sizes.indicator.md}'},label:{fontSize:'{fontSizes.md}'}},
            lg:{root:{minHeight:'{sizes.checkRow.lg}'},control:{width:'{sizes.indicator.lg}',height:'{sizes.indicator.lg}',fontSize:'18px'},label:{fontSize:'{fontSizes.lg}'}},
          }},defaultVariants:{size:'md'},
        },
      },
    },
    globalCss:{':where([data-rd-theme])':{bg:'surface',color:'foreground'}},
    conditions:{hover:'&:hover',active:'&:active',focus:'&:focus',focusVisible:'&:focus-visible',focusWithin:'&:focus-within',invalid:'&:is([data-invalid],[aria-invalid=true])',open:'&[data-state=open]',selected:'&:is([data-selected],[aria-selected=true])',reducedMotion:'@media (prefers-reduced-motion: reduce)',forcedColors:'@media (forced-colors: active)',highlighted:'&[data-highlighted]',checked:'&[data-state="checked"]',disabled:'&:is([data-disabled],:disabled)',inputFocus:'&:has(input:focus-visible) [data-part="control"]'},
    utilities:{
      bg:{property:'backgroundColor',tokens:'colors'},color:{property:'color',tokens:'colors'},borderColor:{property:'borderColor',tokens:'colors'},
      rounded:{property:'borderRadius',tokens:'radii'},shadow:{property:'boxShadow',tokens:'shadows'},
      gap:{property:'gap',tokens:'spacing'},p:{property:'padding',tokens:'spacing'},px:{property:'paddingInline',tokens:'spacing'},py:{property:'paddingBlock',tokens:'spacing'},
      m:{property:'margin',tokens:'spacing'},mx:{property:'marginInline',tokens:'spacing'},my:{property:'marginBlock',tokens:'spacing'},
      h:{property:'height',tokens:'sizes'},w:{property:'width',tokens:'sizes'},minH:{property:'minHeight',tokens:'sizes'},minW:{property:'minWidth',tokens:'sizes'},maxH:{property:'maxHeight',tokens:'sizes'},maxW:{property:'maxWidth',tokens:'sizes'},
      fontFamily:{property:'fontFamily',tokens:'fonts'},fontSize:{property:'fontSize',tokens:'fontSizes'},fontWeight:{property:'fontWeight',tokens:'fontWeights'},lineHeight:{property:'lineHeight',tokens:'lineHeights'},
      zIndex:{property:'zIndex',tokens:'zIndex'},opacity:{property:'opacity',tokens:'opacity'},borderWidth:{property:'borderWidth',tokens:'borderWidths'},
      transitionDuration:{property:'transitionDuration',tokens:'durations'},transitionTimingFunction:{property:'transitionTimingFunction',tokens:'easings'},aspectRatio:{property:'aspectRatio',tokens:'aspectRatios'},
    },
  }
}
