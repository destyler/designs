import { defineConfig, type ReadyComponentOverrides } from "@destyler-ui/system"
import Tailwind from "@destyler-ui/tailwind"

export default defineConfig({
  plugins: [Tailwind("./app.css")],
  components: {
    select: {
      root: "grid gap-2",
      label: "text-sm font-semibold text-emerald-950",
      trigger: "workspace-trigger",
      valueText: "truncate",
      indicator: "text-xl",
      description: "text-xs text-emerald-800",
      positioner: "z-30",
      content: [
        "grid box-border",
        "min-w-[var(--reference-width)]",
        "max-h-[min(20rem,var(--available-height,20rem))]",
        "overflow-y-auto overscroll-contain gap-1",
        "rounded-lg bg-white p-2 shadow-lg",
        "border border-solid border-emerald-200",
      ],
      item: "flex items-center justify-between rounded-md px-3 py-2 cursor-pointer hover:bg-emerald-100 data-[highlighted]:bg-emerald-100",
      itemIndicator: "text-emerald-700",
      variants: { size: { sm: { trigger: "h-9 text-xs" } } },
    },
  } satisfies ReadyComponentOverrides,
})
