interface PageHeroProps {
  eyebrow: string;
  title: string;
  description?: string;
}

export function PageHero({ eyebrow, title, description }: PageHeroProps) {
  return (
    <section className="border-outline-variant/40 bg-surface-container-low w-full border-b">
      <div className="px-margin-mobile py-space-lg md:px-margin md:py-space-xl mx-auto max-w-[1440px]">
        <span className="font-label-caps text-label-caps text-secondary font-semibold uppercase tracking-widest">
          {eyebrow}
        </span>
        <h1 className="font-headline-lg text-headline-lg text-on-surface mt-2 font-semibold tracking-tight">
          {title}
        </h1>
        {description ? (
          <p className="font-body-md text-body-md text-on-surface-variant mt-3 max-w-2xl">
            {description}
          </p>
        ) : null}
      </div>
    </section>
  );
}
