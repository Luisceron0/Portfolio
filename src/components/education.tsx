import { casesSection, education, type Credential, type Locale, type Localized } from '@/content'
import { Reveal } from '@/components/reveal'
import { Section, SectionHeading } from '@/components/section'

/**
 * Formación y certificaciones (SRS v1.4), Ink & Neon (RF-110 v6): los estudios
 * en paneles negros con la fecha en un rótulo de neón;
 * certificaciones e idiomas en hojas blancas con encabezado en etiqueta y
 * checks a mano. Mismo contenido que las secciones del CV.
 */
export function Education({ locale }: { locale: Locale }) {
  return (
    <Section id="formacion" labelledBy="formacion-title">
      <SectionHeading
        id="formacion-title"
        number="06"
        title={education.heading[locale]}
        tone="white"
      />

      <ul className="mt-12 grid gap-6 md:grid-cols-2">
        {education.entries.map((entry, index) => (
          <li key={entry.id}>
            <Reveal delayMs={index * 70} className="h-full">
              <article aria-labelledby={`formacion-${entry.id}`} className="m-card h-full py-6 pl-8 pr-5 sm:pr-6">
                <span className="m-sign text-sm [--sign-r:-3deg]">{entry.period[locale]}</span>
                <h3 id={`formacion-${entry.id}`} className="mt-4 text-lg font-extrabold leading-snug tracking-tight sm:text-xl">
                  {entry.title[locale]}
                </h3>
                <p className="mt-1.5 text-base font-bold text-red">
                  {entry.organization}
                  <span className="font-normal text-ink-muted"> · {entry.location[locale]}</span>
                </p>
                <ul className="mt-4 space-y-2">
                  {entry.highlights[locale].map((highlight) => (
                    <li key={highlight} className="p-bullet text-base leading-relaxed text-ink-muted [--bullet:#FF1E27]">
                      {highlight}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          </li>
        ))}
      </ul>

      <div className="mt-14 grid gap-10 md:grid-cols-2">
        {(
          [
            [education.certificationsHeading, education.certifications],
            [education.languagesHeading, education.languages],
          ] as const
        ).map(([heading, list]: readonly [Localized, readonly Credential[]], index) => (
          <Reveal key={heading.es} delayMs={index * 80}>
            <h3>
              <span className={`m-tag text-xs ${index === 0 ? 'm-tag--red' : ''}`}>{heading[locale]}</span>
            </h3>
            <ul className="m-sheet mt-4 px-6 py-4">
              {list.map((item) => (
                <li key={item.label.es} className="p-bullet p-bullet--check py-1.5 text-base leading-relaxed text-tinta">
                  {item.href ? (
                    <a href={item.href} target="_blank" rel="noopener noreferrer" className="p-link p-link--ink">
                      {item.label[locale]}
                      <span className="sr-only">{casesSection.labels.newTab[locale]}</span>
                    </a>
                  ) : (
                    item.label[locale]
                  )}
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}
