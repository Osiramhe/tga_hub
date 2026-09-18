import type { ElementType, HTMLAttributes, ReactNode } from "react";

import { cn } from "../utils/cn";

type TextVariant =
  | "display-xl"
  | "display-lg"
  | "h1"
  | "h2"
  | "h3"
  | "body-lg"
  | "body-md"
  | "body-sm"
  | "caption"
  | "overline";

const variantMap: Record<TextVariant, string> = {
  "display-xl": "gah-text-display-xl",
  "display-lg": "gah-text-display-lg",
  h1: "gah-text-h1",
  h2: "gah-text-h2",
  h3: "gah-text-h3",
  "body-lg": "gah-text-body-lg",
  "body-md": "gah-text-body-md",
  "body-sm": "gah-text-body-sm",
  caption: "gah-text-caption",
  overline: "gah-text-overline",
};

const defaultElement: Record<TextVariant, ElementType> = {
  "display-xl": "h1",
  "display-lg": "h1",
  h1: "h1",
  h2: "h2",
  h3: "h3",
  "body-lg": "p",
  "body-md": "p",
  "body-sm": "p",
  caption: "span",
  overline: "span",
};

export interface TextProps extends HTMLAttributes<HTMLElement> {
  variant?: TextVariant;
  muted?: boolean;
  accent?: boolean;
  inverse?: boolean;
  balance?: boolean;
  as?: ElementType;
  children: ReactNode;
}

export function Text({
  variant = "body-md",
  muted = false,
  accent = false,
  inverse = false,
  balance = false,
  as,
  className,
  children,
  ...props
}: TextProps) {
  const Component = as ?? defaultElement[variant];

  return (
    <Component
      className={cn(
        variantMap[variant],
        muted && "gah-text-muted",
        accent && "gah-text-accent",
        inverse && "gah-text-inverse",
        balance && "gah-text-balance",
        className,
      )}
      {...props}
    >
      {children}
    </Component>
  );
}
