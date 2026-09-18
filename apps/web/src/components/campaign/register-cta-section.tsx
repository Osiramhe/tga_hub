"use client";

import { ActionCard, Container, Section } from "@gah/ui";

import { CtaLink } from "@/components/attribution";
import type { EventStateContext } from "@/lib/campaign/event-state";

interface RegisterCtaSectionProps {
  stateContext: EventStateContext;
  registerUrl?: string | null;
}

export function RegisterCtaSection({ stateContext, registerUrl }: RegisterCtaSectionProps) {
  if (!stateContext.showRegister) return null;

  const href = registerUrl ?? "#register";

  return (
    <Section id="register" className="ga-section-elevated">
      <Container>
        <ActionCard
          title="Register to Attend"
          description={
            registerUrl
              ? "Secure your place at The General Assembly 2026. Registration takes only a few minutes."
              : "Registration will open here when available. Return to this page to secure your place."
          }
          action={
            <CtaLink href={href} variant="campaign" size="lg" trackAs="register_click">
              {stateContext.primaryCtaLabel}
            </CtaLink>
          }
        />
      </Container>
    </Section>
  );
}
