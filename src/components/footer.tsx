import { footer, hero, type Locale } from '@/content'
import { SlashBar, JaggedEdge } from '@/components/urban'

/**
 * Pie (RF-110 v6): negro, con el borde superior en sierra roja y una barra de
 * velocidad roja. Texto blanco.
 */
export function Footer({ locale }: { locale: Locale }) {
  return (
    <footer className="relative mt-10 border-t-[3px] border-red bg-surface-card text-ink">
      <JaggedEdge className="pointer-events-none absolute inset-x-0 -top-2 h-2.5 w-full" color="#FF1E27" flip />
      <div className="mx-auto max-w-content px-5 py-10 sm:px-8">
        <SlashBar className="mb-6 h-3 w-full max-w-sm" color="#FF1E27" />
        <div className="p-type flex flex-col gap-2 text-xs text-ink">
          <p>{footer.note[locale]}</p>
          <p className="p-display text-sm">{hero.name}</p>
        </div>
      </div>
    </footer>
  )
}
