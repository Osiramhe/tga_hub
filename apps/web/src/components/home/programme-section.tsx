import { Container, Section, Text, Timeline } from "@gah/ui";
import type { ProgrammeItemDto } from "@gah/types";

interface ProgrammeSectionProps {
  items: ProgrammeItemDto[];
}

export function ProgrammeSection({ items }: ProgrammeSectionProps) {
  if (items.length === 0) return null;

  return (
    <Section id="programme">
      <Container>
        <header className="gah-home-section-header">
          <Text variant="overline" accent>
            Schedule
          </Text>
          <Text variant="h1" style={{ marginTop: "var(--gah-space-1)" }}>
            Programme
          </Text>
          <Text variant="body-md" muted style={{ marginTop: "var(--gah-space-1)" }}>
            Three days of worship, teaching, and fellowship — curated for spiritual depth.
          </Text>
        </header>

        <Timeline
          items={items.map((item) => ({
            id: item.id,
            time: item.startTime,
            title: item.title,
            speaker: item.speaker,
            description: item.description,
          }))}
        />
      </Container>
    </Section>
  );
}
