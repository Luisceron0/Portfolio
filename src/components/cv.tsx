import { cv, type Locale } from '@/content'
import { ExternalLinkButton } from '@/components/external-link'
import { Reveal } from '@/components/reveal'
import { SlashBar } from '@/components/urban'

/**
 * RF-103 — descarga del CV.
 *
 * Los dos idiomas se ofrecen etiquetados de forma explícita. No se detecta el
 * idioma del visitante ni se elige por él: es un requisito del criterio, no una
 * preferencia de diseño. Ambos PDF se ofrecen siempre.
 *
 * Los PDF los genera RenderCV desde `cv/*.yaml`; este sitio solo enlaza a los
 * archivos ya generados.
 *
 * Ink & Neon (RF-110 v6): banda amarillo ácido con cinta de peligro y un
 * tajo negro cruzado. Sobre el amarillo TODO el texto es negro y los botones
 * usan la variante `dark`.
 */
export function CvDownloads({ locale }: { locale: Locale }) {
  return (
    <section aria-labelledby="cv-title" id="cv" className="m-acid relative my-8 overflow-x-clip py-24 sm:py-28">
      {/* Tajo negro cruzado en diagonal: solo decoración, detrás del texto. */}
      <div aria-hidden="true" className="bg-tinta pointer-events-none absolute -right-10 top-10 hidden h-10 w-[28rem] rotate-[-14deg] opacity-90 md:block" />

      <div className="relative mx-auto max-w-content px-5 sm:px-8">
        <Reveal>
          <SlashBar className="mb-8 h-3 w-full max-w-xs" color="#050505" draw />

          <h2 id="cv-title" className="p-display text-4xl leading-none text-tinta sm:text-6xl">
            {cv.heading[locale]}
          </h2>

          <p className="mt-5 max-w-2xl text-lg font-medium leading-relaxed text-tinta">{cv.intro[locale]}</p>

          <ul className="mt-8 flex flex-col items-start gap-4 sm:flex-row sm:gap-6">
            {cv.downloads.map((download) => (
              <li key={download.language}>
                <ExternalLinkButton
                  link={{ label: download.label, href: download.href }}
                  locale={locale}
                  variant="dark"
                  download={download.fileName}
                />
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  )
}
