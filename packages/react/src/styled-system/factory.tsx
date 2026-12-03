"use client"

import { createElement, forwardRef } from "react"
import type { ComponentPropsWithoutRef, ComponentRef, ElementType } from "react"
import { cx } from "../utils/cx"

/** Static style factory. Kit continues to own DOM events, polymorphism and refs. */
export function styled<C extends ElementType>(
  Component: C,
  useClassName: () => string | undefined,
  displayName: string,
) {
  type Props = ComponentPropsWithoutRef<C>
  const Styled = forwardRef<ComponentRef<C>, Props>((props, ref) => {
    const className = cx(
      useClassName(),
      (props as { className?: string }).className,
    )
    return createElement(Component, { ...props, className, ref })
  })
  Styled.displayName = displayName
  return Styled
}
