import type { CSSProperties, ReactNode } from "react";

interface MaterialIconProps {
  name: string;
  className?: string;
  filled?: boolean;
  style?: CSSProperties;
  children?: ReactNode;
}

export function MaterialIcon({ name, className = "", filled = false, style }: MaterialIconProps) {
  return (
    <span
      className={`material-symbols-outlined ${className}`.trim()}
      aria-hidden="true"
      style={{
        ...(filled ? { fontVariationSettings: "'FILL' 1" } : undefined),
        ...style,
      }}
    >
      {name}
    </span>
  );
}
