import { Accordion, Container, Section, Text } from "@gah/ui";
import type { FaqDto } from "@gah/types";

interface FaqSectionProps {
  faqs: FaqDto[];
}

export function FaqSection({ faqs }: FaqSectionProps) {
  if (faqs.length === 0) return null;

  return (
    <Section id="faq" className="gah-home-faq-section">
      <Container>
        <header className="gah-home-section-header">
          <Text variant="overline" accent>
            Questions
          </Text>
          <Text variant="h1" style={{ marginTop: "var(--gah-space-1)" }}>
            Frequently Asked
          </Text>
        </header>

        <Accordion
          items={faqs.map((faq) => ({
            id: faq.id,
            question: faq.question,
            answer: faq.answer,
          }))}
          defaultOpenId={faqs[0]?.id}
        />
      </Container>
    </Section>
  );
}
