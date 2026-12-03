import type { CSSProperties, ReactNode } from 'react'

import { Reveal } from '@/components/reveal'
import { Burst, SlashBar } from '@/components/urban'

/**
 * RF-110 v6 (Ink & Neon): cada sección tiene su neón (rojo, cian o amarillo).
 * El color orienta: dice en qué parte de la página estás.
 *
 * Las clases se escriben completas y no se componen con plantillas
 * (`text-${x}`): Tailwind analiza el código como texto plano y una clase
 * construida en tiempo de ejecución nunca llega al CSS final.
 *
 * Los tres neones son legibles como texto sobre negro y con letra negra
 * encima cuando son fondo (check:contrast).
 */
export type Tone = 'red' | 'cyan' | 'acid'

export const TONE_HEX: Record<Tone, string> = {
  red: '#FF1E27',
  cyan: '#00F0FF',
  acid: '#FFE600',
}

/** Estilo en línea que expone el tono a los efectos de globals.css. */
export function toneVar(tone: Tone): CSSProperties {
  return { '--tone': TONE_HEX[tone] } as CSSProperties
}

export const TONE_TEXT: Record<Tone, string> = {
  red: 'text-red',
  cyan: 'text-cyan',
  acid: 'text-acid',
}

export const TONE_BG: Record<Tone, string> = {
  red: 'bg-red',
  cyan: 'bg-cyan',
  acid: 'bg-acid',
}

export const TONE_BORDER: Record<Tone, string> = {
  red: 'border-red',
  cyan: 'border-cyan',
  acid: 'border-acid',
}

export const TONE_HOVER_BORDER: Record<Tone, string> = {
  red: 'hover:border-red',
  cyan: 'hover:border-cyan',
  acid: 'hover:border-acid',
}

/**
 * Cabecera de sección: el número en grafiti con un estallido detrás, el
 * título en una caja blanca inclinada con sombra sólida (Persona) y debajo
 * una barra de velocidad que se dibuja al entrar.
 *
 * El número es decorativo (`aria-hidden`): un lector de pantalla ya anuncia el
 * orden de los encabezados. `onPaper` pone número, barra e intro en negro
 * cuando la sección es una banda de neón (roja, cian o amarilla).
 */
export function SectionHeading({
  id,
  number,
  title,
  intro,
  tone,
  onPaper = false,
}: {
  id: string
  number: string
  title: string
  intro?: string
  tone: Tone
  onPaper?: boolean
}) {
  return (
    <Reveal>
      <div className="relative flex items-end gap-3 sm:gap-6" style={toneVar(tone)}>
        <span aria-hidden="true" className="relative -mb-2 select-none">
          <Burst
            className="absolute -left-4 -top-6 h-28 w-28 sm:h-36 sm:w-36"
            color={onPaper ? '#FFFFFF' : TONE_HEX[tone]}
          />
          <span
            className={`p-graffiti p-parallax relative block text-6xl leading-none min-[400px]:text-7xl sm:text-8xl md:text-9xl ${
              onPaper ? 'text-tinta' : 'text-paper'
            } [filter:drop-shadow(4px_4px_0_#050505)]`}
          >
            {number}
          </span>
        </span>

        <div className="min-w-0 pb-1">
          <h2 id={id} className="p-display text-[clamp(1.1rem,5.4vw,1.6rem)] leading-none [overflow-wrap:anywhere] sm:text-5xl md:text-6xl">
            <span className="p-title-box">{title}</span>
          </h2>
        </div>
      </div>

      <div aria-hidden="true" className="mt-6 flex items-center gap-2">
        <SlashBar className="h-3 w-full max-w-md" color={onPaper ? '#050505' : TONE_HEX[tone]} draw />
      </div>

      {intro && (
        <p className={`mt-6 max-w-2xl text-lg leading-relaxed ${onPaper ? 'text-tinta' : 'text-ink-muted'}`}>
          {intro}
        </p>
      )}
    </Reveal>
  )
}

const BAND_CLASS = { red: 'm-red', cyan: 'm-cyan', acid: 'm-acid', grid: 'm-grid' } as const

/**
 * Contenedor de sección.
 *
 * `band` saca la sección a sangre con los bordes en diagonal: `red`, `cyan` y
 * `acid` (neón con letra negra) o `grid` (negro con rejilla cian y letra
 * blanca). Las tarjetas que van dentro son su propio material (panel, hoja).
 *
 * El `<section>` es SIEMPRE el elemento con `id` y `aria-labelledby`, con o
 * sin banda: los tests y las anclas de la nav no dependen del estilo.
 */
export function Section({
  id,
  labelledBy,
  className = '',
  band,
  children,
}: {
  id: string
  labelledBy: string
  className?: string
  band?: 'red' | 'cyan' | 'acid' | 'grid'
  children: ReactNode
}) {
  if (band) {
    return (
      <section
        id={id}
        aria-labelledby={labelledBy}
        className={`${BAND_CLASS[band]} relative my-8 overflow-x-clip py-24 sm:py-32 ${className}`}
      >
        <div className="relative mx-auto max-w-content px-5 sm:px-8">{children}</div>
      </section>
    )
  }

  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={`mx-auto max-w-content px-5 py-16 sm:px-8 sm:py-24 ${className}`}
    >
      {children}
    </section>
  )
}
