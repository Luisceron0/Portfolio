import type { CSSProperties, ReactNode } from 'react'

/**
 * RF-110 v6 (Ink & Neon): adornos urbanos y ciberpunk, dibujados en el código.
 *
 * Todos son SVG inline, `aria-hidden`, sin eventos de puntero y sin assets de
 * terceros. Geometría dura: rectas, cortes diagonales y ángulos, nunca trazos
 * a mano. Colores: negro, blanco y los tres neones.
 *
 * Límite: como máximo 3 adornos (barra, estallido, chispas) por pantalla.
 *
 * Los trazos que "se dibujan" al revelarse llevan `pathLength={1}` y la clase
 * `p-draw` (globals.css): animan `stroke-dashoffset`, nunca filtros.
 */

const base = {
  'aria-hidden': true,
  focusable: false,
} as const

function cls(extra = '') {
  return `pointer-events-none select-none ${extra}`
}

/** Barra de velocidad: un tajo recto con una línea fina detrás (reglas, subrayados). */
export function SlashBar({
  className = '',
  color = '#FFFFFF',
  draw = false,
}: {
  className?: string
  color?: string
  draw?: boolean
}) {
  return (
    <svg
      {...base}
      viewBox="0 0 300 18"
      preserveAspectRatio="none"
      className={cls(`${draw ? 'p-draw' : ''} ${className}`)}
    >
      <path pathLength={1} d="M2 9H298" fill="none" stroke={color} strokeWidth="6" strokeLinecap="square" />
      <path pathLength={1} d="M40 16H230" fill="none" stroke={color} strokeWidth="2" opacity="0.6" />
    </svg>
  )
}

/** Estallido de cómic con puntas rectas: el "golpe" detrás de los números. */
export function Burst({ className = '', color = '#FF1E27' }: { className?: string; color?: string }) {
  return (
    <svg {...base} viewBox="0 0 200 200" className={cls(className)}>
      <path
        fill={color}
        d="M100 4 116 62 168 22 140 78 198 74 146 104 192 140 132 128 146 190 104 140 74 196 76 134 14 162 56 112 4 92 64 82 30 26 86 60Z"
      />
    </svg>
  )
}

/** Chevron de dirección (hacia abajo por defecto). */
export function Chevron({
  className = '',
  color = 'currentColor',
  direction = 'down',
}: {
  className?: string
  color?: string
  direction?: 'down' | 'left' | 'right'
}) {
  const rotate = direction === 'down' ? 0 : direction === 'left' ? 90 : -90
  return (
    <svg
      {...base}
      viewBox="0 0 40 48"
      className={cls(`p-draw ${className}`)}
      style={{ transform: `rotate(${rotate}deg)` }}
    >
      <path pathLength={1} d="M20 4V40" fill="none" stroke={color} strokeWidth="3.5" />
      <path pathLength={1} d="M7 27 20 41 33 27" fill="none" stroke={color} strokeWidth="3.5" strokeLinejoin="miter" />
    </svg>
  )
}

/**
 * Palabras gigantes en abanico (menú P3R) en contorno de neón, sin relleno ni
 * halo: fondo tipográfico de una banda. Solo decoración (`aria-hidden`), y
 * repite texto que ya está en la página.
 */
export function FanWords({ words, className = '' }: { words: readonly string[]; className?: string }) {
  return (
    <div aria-hidden="true" className={cls(`p-fan absolute -z-10 ${className}`)}>
      {words.map((word, i) => (
        <span key={word} style={{ '--i': i } as CSSProperties}>
          {word}
        </span>
      ))}
    </div>
  )
}

/** Nodo de circuito: un rombo rojo con borde negro (timeline). */
export function CircuitNode({ className = '' }: { className?: string }) {
  return (
    <svg {...base} viewBox="0 0 24 24" className={cls(className)}>
      <path d="M12 2 22 12 12 22 2 12Z" fill="#FF1E27" stroke="#050505" strokeWidth="2" />
      <path d="M12 8 16 12 12 16 8 12Z" fill="#050505" />
    </svg>
  )
}

/** Borde en sierra para la cabeza o el pie de una tira (el guiño callejero). */
export function JaggedEdge({
  className = '',
  color = '#FF1E27',
  flip = false,
}: {
  className?: string
  color?: string
  flip?: boolean
}) {
  return (
    <svg
      {...base}
      viewBox="0 0 400 10"
      preserveAspectRatio="none"
      className={cls(className)}
      style={flip ? { transform: 'scaleY(-1)' } : undefined}
    >
      <path
        fill={color}
        d="M0 0h400v3l-10 7-10-7-10 7-10-7-10 7-10-7-10 7-10-7-10 7-10-7-10 7-10-7-10 7-10-7-10 7-10-7-10 7-10-7-10 7-10-7-10 7-10-7-10 7-10-7-10 7-10-7-10 7-10-7-10 7-10-7-10 7-10-7-10 7-10-7-10 7-10-7-10 7-10-7-10 7-10-7V0Z"
      />
    </svg>
  )
}

/** Tecla: un recuadro cuadrado con borde, para la "A" del menú de pausa. */
export function KeyCap({
  className = '',
  children,
}: {
  className?: string
  children?: ReactNode
}) {
  return (
    <span
      aria-hidden="true"
      className={`relative inline-flex items-center justify-center border-2 border-current shadow-[2px_2px_0_currentColor] ${className}`}
    >
      {children}
    </span>
  )
}

/**
 * Chispas que parpadean a saltos (`steps(4)`, a 12 fps): el detalle secundario
 * con textura de animación hecha a mano. Quietas con movimiento reducido.
 */
export function Sparks({ className = '', color = '#FFE600' }: { className?: string; color?: string }) {
  return (
    <svg {...base} viewBox="0 0 120 120" className={cls(`p-sparks ${className}`)}>
      <path d="M60 6 66 52 112 60 66 68 60 114 54 68 8 60 54 52Z" fill={color} />
      <path d="M100 14 103 24 113 27 103 30 100 40 97 30 87 27 97 24Z" fill={color} />
      <path d="M22 86 24 94 32 96 24 98 22 106 20 98 12 96 20 94Z" fill={color} />
    </svg>
  )
}
