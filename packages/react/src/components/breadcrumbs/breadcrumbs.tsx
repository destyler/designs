import { useEffect, useRef } from "react"
import {
  resolveSlotClass,
  resolveRecipeApi,
} from "../../styled-system/recipe-contract"
import { resolveRootApi, attachRootRef } from "../../hooks/dom-ref"
import type { MouseEvent } from "react"
import { Breadcrumbs as Primitive } from "@destyler-kit/react"
import { prepareBreadcrumbs } from "./model"
import type { BreadcrumbsItem, BreadcrumbsProps } from "./types"

export type { BreadcrumbsItem, BreadcrumbsProps } from "./types"

export function Breadcrumbs({
  items,
  label = "Breadcrumb",
  separator = "/",
  onNavigate,
  slotProps,
  rootProps,
  rootRef,
  size,
}: BreadcrumbsProps & {
  onNavigate?: (
    event: MouseEvent<HTMLAnchorElement>,
    item: BreadcrumbsItem,
  ) => void
}) {
  const trail = prepareBreadcrumbs(items)
  const wrapper = useRef<HTMLDivElement>(null)
  const readyRoot = resolveRootApi(rootProps)
  useEffect(() => attachRootRef(rootRef, wrapper.current), [rootRef])
  return (
    <div
      ref={wrapper}
      className={readyRoot.className}
      {...readyRoot.attributes}
      {...resolveRecipeApi("breadcrumbs", { size })}
    >
      <Primitive.Root
        className={resolveSlotClass(slotProps, "root")}
        items={trail}
        aria-label={label}
      >
        <Primitive.List className={resolveSlotClass(slotProps, "list")}>
          {trail.map((item, index) => (
            <Primitive.Item
              className={resolveSlotClass(slotProps, "item")}
              key={item.id}
              item={item}
              aria-label={undefined}
            >
              {index > 0 && (
                <Primitive.Separator
                  className={resolveSlotClass(slotProps, "separator")}
                >
                  {separator}
                </Primitive.Separator>
              )}
              <Primitive.Link
                className={resolveSlotClass(slotProps, "link")}
                item={item}
                onClick={
                  item.href
                    ? (event) => onNavigate?.(event, item.source)
                    : undefined
                }
              >
                {item.label}
              </Primitive.Link>
            </Primitive.Item>
          ))}
        </Primitive.List>
      </Primitive.Root>
    </div>
  )
}
