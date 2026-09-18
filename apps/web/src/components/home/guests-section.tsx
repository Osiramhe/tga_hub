import { Container, GuestCard, GuestGrid, Section, Text } from "@gah/ui";
import type { GuestDto } from "@gah/types";

interface GuestsSectionProps {
  guests: GuestDto[];
}

export function GuestsSection({ guests }: GuestsSectionProps) {
  if (guests.length === 0) return null;

  const sorted = [...guests].sort((a, b) => {
    if (a.isFeatured && !b.isFeatured) return -1;
    if (!a.isFeatured && b.isFeatured) return 1;
    return 0;
  });

  return (
    <Section id="guests">
      <Container>
        <header className="gah-home-section-header">
          <Text variant="overline" accent>
            Speakers
          </Text>
          <Text variant="h1" style={{ marginTop: "var(--gah-space-1)" }}>
            Guest Ministers
          </Text>
          <Text variant="body-md" muted style={{ marginTop: "var(--gah-space-1)" }}>
            Anointed voices guiding this assembly — loaded dynamically from our database.
          </Text>
        </header>

        <GuestGrid>
          {sorted.map((guest) => (
            <GuestCard
              key={guest.id}
              name={guest.name}
              title={guest.title}
              bio={guest.bio}
              imageUrl={guest.imageUrl}
              featured={guest.isFeatured}
            />
          ))}
        </GuestGrid>
      </Container>
    </Section>
  );
}
