import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

import { cn } from "../utils/cn";

type ButtonVariant =
  "gold" | "campaign" | "campaign-outline" | "primary" | "secondary" | "ghost" | "inverse";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonBaseProps {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  icon?: ReactNode;
  iconPosition?: "leading" | "trailing";
  className?: string;
}

export type ButtonProps = ButtonBaseProps &
  ButtonHTMLAttributes<HTMLButtonElement> & { href?: never };

export type ButtonLinkProps = ButtonBaseProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

function ButtonContent({
  children,
  icon,
  iconPosition = "trailing",
}: Pick<ButtonBaseProps, "children" | "icon" | "iconPosition">) {
  return (
    <>
      {icon && iconPosition === "leading" && (
        <span className="gah-btn__icon gah-btn__icon--leading">{icon}</span>
      )}
      {children}
      {icon && iconPosition === "trailing" && (
        <span className="gah-btn__icon gah-btn__icon--trailing">{icon}</span>
      )}
    </>
  );
}

export function Button({
  children,
  variant = "gold",
  size = "md",
  fullWidth = false,
  icon,
  iconPosition = "trailing",
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      type="button"
      className={cn(
        "gah-btn",
        `gah-btn--${variant}`,
        `gah-btn--${size}`,
        fullWidth && "gah-btn--full",
        className,
      )}
      {...props}
    >
      <ButtonContent icon={icon} iconPosition={iconPosition}>
        {children}
      </ButtonContent>
    </button>
  );
}

export function ButtonLink({
  children,
  variant = "gold",
  size = "md",
  fullWidth = false,
  icon,
  iconPosition = "trailing",
  className,
  href,
  ...props
}: ButtonLinkProps) {
  return (
    <a
      href={href}
      className={cn(
        "gah-btn",
        `gah-btn--${variant}`,
        `gah-btn--${size}`,
        fullWidth && "gah-btn--full",
        className,
      )}
      {...props}
    >
      <ButtonContent icon={icon} iconPosition={iconPosition}>
        {children}
      </ButtonContent>
    </a>
  );
}
