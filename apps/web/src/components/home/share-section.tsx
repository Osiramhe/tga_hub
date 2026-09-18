import { Container, Section } from "@gah/ui";

import { NotificationSubscribe, ShareActions } from "@/components/attribution";

interface ShareSectionProps {
  eventTitle: string;
}

export function ShareSection({ eventTitle }: ShareSectionProps) {
  return (
    <Section id="share">
      <Container>
        <div
          style={{
            display: "grid",
            gap: "var(--gah-space-4)",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          }}
        >
          <ShareActions shareTitle={eventTitle} shareText={`Join me at ${eventTitle}`} />
          <NotificationSubscribe />
        </div>
      </Container>
    </Section>
  );
}
