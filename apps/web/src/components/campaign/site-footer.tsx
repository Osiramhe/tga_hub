import { Container, Text } from "@gah/ui";

const FOOTER_COLUMNS = [
  {
    title: "Assembly",
    links: [
      { label: "Programme", href: "/programme" },
      { label: "Ministers", href: "#ministers" },
      { label: "Logistics", href: "/logistics" },
      { label: "FAQ", href: "/faq" },
    ],
  },
  {
    title: "Engagement",
    links: [
      { label: "Broadcast", href: "/watch" },
      { label: "Live Updates", href: "/updates" },
      { label: "Invite", href: "/invite" },
      { label: "Register", href: "#register" },
    ],
  },
  {
    title: "Governance",
    links: [
      { label: "Support & FAQ", href: "/faq" },
      { label: "Privacy", href: "#" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="ga-footer">
      <Container>
        <div className="ga-footer__inner">
          <div>
            <div className="ga-footer__brand-row">
              <span className="ga-footer__mark" aria-hidden="true">
                ★
              </span>
              <span className="ga-footer__title">THE GENERAL ASSEMBLY 2026</span>
            </div>
            <p className="ga-footer__scripture">
              &ldquo;Nay, in all these things we are more than conquerors through him that loved
              us.&rdquo;
            </p>
            <Text variant="label-caps" muted>
              Romans 8:37 · Koinonia Global Convocation
            </Text>
          </div>

          <div className="ga-footer__links-grid">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title}>
                <p className="ga-footer__col-title">{col.title}</p>
                <ul className="ga-footer__col-links">
                  {col.links.map((link) => (
                    <li key={link.href}>
                      <a href={link.href}>{link.label}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <Text variant="caption" muted style={{ marginTop: "var(--gah-space-6)", display: "block" }}>
          © {new Date().getFullYear()} Koinonia Global. All rights reserved.
        </Text>
      </Container>
    </footer>
  );
}
