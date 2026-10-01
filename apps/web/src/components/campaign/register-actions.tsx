"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { useAttribution } from "@/components/attribution";
import { trackInviteConversion } from "@/lib/invite/track-conversion";

interface RegisterActionProps {
  href: string;
  external: boolean;
  className?: string;
  disabled?: boolean;
  children: React.ReactNode;
}

export function RegisterAction({
  href,
  external,
  className,
  disabled = false,
  children,
}: RegisterActionProps) {
  const { withAttribution, trackEvent } = useAttribution();
  const router = useRouter();
  const target = withAttribution(href);

  if (external) {
    return (
      <a
        href={target}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
        onClick={() => {
          void trackEvent("register_click", { destination: "external" });
          void trackInviteConversion(trackEvent, { action: "register" });
        }}
      >
        {children}
      </a>
    );
  }

  if (disabled) {
    return (
      <button type="button" disabled className={className}>
        {children}
      </button>
    );
  }

  if (href.startsWith("/")) {
    return (
      <Link
        href={target}
        className={className}
        onClick={() => {
          void trackEvent("register_click", { destination: href });
          void trackInviteConversion(trackEvent, { action: "register" });
        }}
      >
        {children}
      </Link>
    );
  }

  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        void trackEvent("register_click");
        router.push(target);
      }}
    >
      {children}
    </button>
  );
}
