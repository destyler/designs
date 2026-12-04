import { defineConfig, type ReadyComponentOverrides } from "@destyler-ui/system"
import UnoCSS from "@destyler-ui/unocss"

export default defineConfig({
  plugins: [UnoCSS()],
  components: {
    select: {
      root: "grid gap-2",
      label: "text-sm font-bold text-indigo-950",
      trigger: "workspace-trigger",
      valueText: "truncate",
      indicator: "text-xl",
      description: "text-xs text-indigo-700",
      positioner: "z-30",
      content: [
        "grid box-border",
        "min-w-[var(--reference-width)]",
        "max-h-[min(20rem,var(--available-height,20rem))]",
        "overflow-y-auto overscroll-contain gap-1",
        "rounded-xl bg-white p-2 shadow-xl",
        "border border-solid border-indigo-200",
      ],
      item: "flex items-center justify-between rounded-lg px-3 py-2 cursor-pointer hover:bg-indigo-100 data-[highlighted]:bg-indigo-100",
      itemIndicator: "text-indigo-700",
      variants: { size: { sm: { trigger: "h-9 text-xs" } } },
    },
  } satisfies ReadyComponentOverrides,
})
