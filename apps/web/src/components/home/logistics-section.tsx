import { ButtonLink, Container, Section, Text } from "@gah/ui";
import type { HomepageEventDto } from "@gah/types";

interface LogisticsSectionProps {
  venue: HomepageEventDto["venue"];
}

export function LogisticsSection({ venue }: LogisticsSectionProps) {
  const directionsHref =
    venue.directionsUrl ??
    (venue.latitude && venue.longitude
      ? `https://www.google.com/maps/dir/?api=1&destination=${venue.latitude},${venue.longitude}`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${venue.name} ${venue.city}`)}`);

  const embedUrl =
    venue.mapEmbedUrl ??
    `https://maps.google.com/maps?q=${encodeURIComponent(`${venue.name}, ${venue.city}`)}&output=embed`;

  return (
    <Section id="logistics">
      <Container>
        <header className="gah-home-section-header">
          <Text variant="overline" accent>
            Plan Your Visit
          </Text>
          <Text variant="h1" style={{ marginTop: "var(--gah-space-1)" }}>
            Logistics
          </Text>
        </header>

        <div className="gah-home-logistics">
          <div className="gah-home-logistics__details">
            <div className="gah-home-logistics__address">
              <Text variant="h3">{venue.name}</Text>
              <Text variant="body-md" muted style={{ marginTop: "var(--gah-space-1)" }}>
                {venue.address}
              </Text>
              <Text variant="body-sm" muted style={{ marginTop: "4px" }}>
                {venue.city}, {venue.country}
              </Text>
            </div>

            <ButtonLink
              href={directionsHref}
              variant="gold"
              size="lg"
              target="_blank"
              rel="noopener noreferrer"
            >
              Get Directions
            </ButtonLink>
          </div>

          <div className="gah-home-logistics__map">
            <iframe
              title={`Map showing location of ${venue.name}`}
              src={embedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
      </Container>
    </Section>
  );
}
