import type { HTMLAttributes } from "react";

import { cn } from "../utils/cn";

type SkeletonVariant = "text" | "circle" | "rect";

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  variant?: SkeletonVariant;
  width?: string | number;
  height?: string | number;
  dark?: boolean;
}

export function Skeleton({
  variant = "rect",
  width,
  height,
  dark = false,
  className,
  style,
  ...props
}: SkeletonProps) {
  return (
    <div
      className={cn(
        "gah-skeleton",
        `gah-skeleton--${variant}`,
        dark && "gah-skeleton--dark",
        className,
      )}
      style={{
        width: typeof width === "number" ? `${width}px` : width,
        height: typeof height === "number" ? `${height}px` : height,
        ...style,
      }}
      aria-hidden="true"
      {...props}
    />
  );
}

export interface SkeletonTextProps extends HTMLAttributes<HTMLDivElement> {
  lines?: number;
  dark?: boolean;
}

export function SkeletonText({ lines = 3, dark = false, className, ...props }: SkeletonTextProps) {
  const widths = ["100%", "92%", "78%", "85%"];

  return (
    <div className={cn("gah-skeleton-group", className)} {...props}>
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} variant="text" dark={dark} width={widths[i % widths.length]} />
      ))}
    </div>
  );
}

export interface SkeletonCardProps extends HTMLAttributes<HTMLDivElement> {
  dark?: boolean;
}

export function SkeletonCard({ dark = false, className, ...props }: SkeletonCardProps) {
  return (
    <div className={cn("gah-skeleton-card", className)} {...props}>
      <div className="gah-skeleton-card__header">
        <Skeleton
          variant="circle"
          width={40}
          height={40}
          dark={dark}
          className="gah-skeleton-card__avatar"
        />
        <div className="gah-skeleton-card__lines">
          <Skeleton variant="text" width="60%" dark={dark} />
          <Skeleton variant="text" width="40%" dark={dark} />
        </div>
      </div>
      <Skeleton variant="rect" dark={dark} className="gah-skeleton-card__media" />
      <SkeletonText lines={2} dark={dark} />
    </div>
  );
}
