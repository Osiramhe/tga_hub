import {
  BottomMobileCTA,
  Button,
  ButtonLink,
  Card,
  CardBody,
  CardHeader,
  Container,
  Divider,
  EmptyState,
  Hero,
  HeroCTA,
  IconArrowRight,
  IconCalendar,
  IconCheck,
  IconHome,
  IconInbox,
  IconUser,
  IconUsers,
  Navigation,
  Page,
  Section,
  SkeletonCard,
  StickyHeroBar,
  SuccessState,
  TabBar,
  Text,
} from "@gah/ui";

export default function HomePage() {
  return (
    <Page hasTabBar hasBottomCTA>
      <Navigation
        brand="Assembly Hub"
        mark="G"
        links={[
          { label: "Gatherings", href: "#", active: true },
          { label: "Community", href: "#" },
          { label: "Resources", href: "#" },
        ]}
        actions={
          <Button variant="ghost" size="sm">
            Sign In
          </Button>
        }
      />

      <StickyHeroBar
        title="Spring Assembly 2026"
        subtitle="Registration now open"
        action={
          <Button size="sm" variant="gold">
            Register
          </Button>
        }
      />

      <Hero cinematic>
        <Container>
          <Text variant="overline" accent inverse className="gah-animate-fade-in">
            General Assembly Hub
          </Text>
          <Text
            variant="display-xl"
            inverse
            balance
            className="gah-animate-fade-up-cinematic gah-animate-delay-1"
            style={{ marginTop: "var(--gah-space-2)" }}
          >
            Gather in purpose. Grow in spirit.
          </Text>
          <Text
            variant="body-lg"
            inverse
            muted
            className="gah-animate-fade-up gah-animate-delay-2"
            style={{ marginTop: "var(--gah-space-2)", maxWidth: "480px", opacity: 0.8 }}
          >
            A premium digital sanctuary for assemblies, communities, and sacred gatherings —
            designed for the modern age.
          </Text>

          <HeroCTA
            dark
            hint="Free to explore · No account required"
            actions={
              <>
                <Button size="lg" icon={<IconArrowRight />}>
                  Begin Your Journey
                </Button>
                <ButtonLink href="#" variant="inverse" size="lg">
                  Watch Overview
                </ButtonLink>
              </>
            }
          />
        </Container>
      </Hero>

      <Section>
        <Container>
          <Text variant="overline" accent>
            Featured
          </Text>
          <Text variant="h1" style={{ marginTop: "var(--gah-space-1)" }}>
            Upcoming Gatherings
          </Text>

          <div
            style={{
              display: "grid",
              gap: "var(--gah-space-3)",
              marginTop: "var(--gah-space-4)",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            }}
          >
            <Card variant="elevated">
              <CardHeader label="March 2026" />
              <CardBody>
                <Text variant="h3">National Assembly</Text>
                <Text variant="body-sm" muted style={{ marginTop: "var(--gah-space-1)" }}>
                  A three-day gathering of worship, fellowship, and renewal.
                </Text>
              </CardBody>
            </Card>

            <Card variant="dark">
              <CardHeader label="Premium" />
              <CardBody>
                <Text variant="h3" inverse>
                  Leadership Summit
                </Text>
                <Text
                  variant="body-sm"
                  inverse
                  muted
                  style={{ marginTop: "var(--gah-space-1)", opacity: 0.7 }}
                >
                  Intimate sessions for stewards and community leaders.
                </Text>
              </CardBody>
            </Card>

            <Card variant="glass">
              <CardHeader label="Virtual" />
              <CardBody>
                <Text variant="h3">Online Fellowship</Text>
                <Text variant="body-sm" muted style={{ marginTop: "var(--gah-space-1)" }}>
                  Connect across distances in guided spiritual sessions.
                </Text>
              </CardBody>
            </Card>
          </div>
        </Container>
      </Section>

      <Divider gold />

      <Section>
        <Container>
          <Text variant="h2">Design System Preview</Text>
          <Text variant="body-md" muted style={{ marginTop: "var(--gah-space-1)" }}>
            Foundation components — skeleton, empty, and success states.
          </Text>

          <div
            style={{
              display: "grid",
              gap: "var(--gah-space-4)",
              marginTop: "var(--gah-space-4)",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            }}
          >
            <SkeletonCard />

            <EmptyState
              cinematic
              icon={<IconInbox width={28} height={28} />}
              title="No gatherings yet"
              description="When assemblies are scheduled, they will appear here. Check back soon or explore featured events."
              actions={
                <>
                  <Button variant="gold" size="md">
                    Browse Events
                  </Button>
                  <Button variant="secondary" size="md">
                    Learn More
                  </Button>
                </>
              }
            />

            <SuccessState
              icon={<IconCheck width={28} height={28} />}
              title="Registration complete"
              description="You're confirmed for Spring Assembly 2026. A confirmation has been sent to your email."
              actions={
                <Button variant="primary" size="md">
                  View Details
                </Button>
              }
            />
          </div>
        </Container>
      </Section>

      <BottomMobileCTA withTabBar>
        <Button fullWidth size="lg" icon={<IconArrowRight />}>
          Register for Assembly
        </Button>
      </BottomMobileCTA>

      <TabBar
        items={[
          { label: "Home", href: "#", icon: <IconHome />, active: true },
          { label: "Events", href: "#", icon: <IconCalendar /> },
          { label: "Community", href: "#", icon: <IconUsers /> },
          { label: "Profile", href: "#", icon: <IconUser /> },
        ]}
      />
    </Page>
  );
}
