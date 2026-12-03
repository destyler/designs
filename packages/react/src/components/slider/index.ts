import { SliderReady } from "./slider-ready"
import * as namespace from "./namespace"
export const Slider = /* @__PURE__ */ Object.assign(SliderReady, namespace)
export { SliderReady }
export {
  SliderRoot,
  SliderPropsProvider,
  SliderRootProvider,
  SliderLabel,
  SliderControl,
  SliderTrack,
  SliderRange,
  SliderThumb,
  SliderHiddenInput,
  SliderContext,
  SliderMarker,
  SliderMarkerGroup,
  SliderDraggingIndicator,
  SliderControlWrap,
  useSliderStyles,
} from "./slider"
export type {
  SliderRootProps,
  SliderRootProviderProps,
  SliderLabelProps,
  SliderControlProps,
  SliderTrackProps,
  SliderRangeProps,
  SliderThumbProps,
} from "./slider"
export type { SliderProps } from "../../../../shared/types"
