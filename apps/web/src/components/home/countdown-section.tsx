import { Container, Countdown, Text } from "@gah/ui";

interface CountdownSectionProps {
  targetDate: string;
  eventTitle: string;
}

export function CountdownSection({ targetDate, eventTitle }: CountdownSectionProps) {
  return (
    <section className="gah-home-countdown-section" aria-labelledby="countdown-heading">
      <Container>
        <Text
          id="countdown-heading"
          variant="overline"
          accent
          inverse
          style={{ textAlign: "center" }}
        >
          Countdown to {eventTitle}
        </Text>
        <div style={{ marginTop: "var(--gah-space-3)" }}>
          <Countdown targetDate={targetDate} variant="dark" />
        </div>
      </Container>
    </section>
  );
}
