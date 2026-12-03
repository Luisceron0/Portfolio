#!/usr/bin/env node
/**
 * Verifica en frío los ratios de contraste que tailwind.config.ts AFIRMA que
 * cumplen WCAG AA (RF-110 v5, zine de papel).
 *
 * Existe porque una versión anterior de la paleta citaba ratios calculados de
 * memoria. Aquí se miden. Ver tasks/lessons.md.
 *
 * Fórmula de contraste relativo: WCAG 2.x, relative luminance + ratio.
 * https://www.w3.org/TR/WCAG21/#contrast-minimum
 *
 * Uso: npm run check:contrast
 */

/** @param {string} hex */
function relativeLuminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  const linear = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)
}

function contrastRatio(hexA, hexB) {
  const lA = relativeLuminance(hexA)
  const lB = relativeLuminance(hexB)
  const [lighter, darker] = lA > lB ? [lA, lB] : [lB, lA]
  return (lighter + 0.05) / (darker + 0.05)
}

// Los mismos valores hex que tailwind.config.ts. Si uno cambia allá y no
// aquí, este script deja de reflejar la realidad.
const PALETTE = {
  surface: '#0A0A0C',
  surfaceCard: '#050505',
  paper: '#FFFFFF',
  ink: '#FFFFFF',
  inkMuted: '#C9C9D1',
  tinta: '#050505',
  tintaMuted: '#2E2E36',
  red: '#FF1E27',
  cyan: '#00F0FF',
  acid: '#FFE600',
}

const NEONS = ['red', 'cyan', 'acid']

/** Cada par que el sitio realmente usa como texto sobre fondo. */
const PAIRS = [
  { label: 'ink sobre surface (texto principal)', fg: PALETTE.ink, bg: PALETTE.surface, min: 4.5 },
  { label: 'ink sobre surface-card (paneles)', fg: PALETTE.ink, bg: PALETTE.surfaceCard, min: 4.5 },
  { label: 'ink-muted sobre surface', fg: PALETTE.inkMuted, bg: PALETTE.surface, min: 4.5 },
  { label: 'ink-muted sobre surface-card', fg: PALETTE.inkMuted, bg: PALETTE.surfaceCard, min: 4.5 },
  { label: 'tinta sobre paper (hojas, títulos, campos)', fg: PALETTE.tinta, bg: PALETTE.paper, min: 4.5 },
  { label: 'tinta-muted sobre paper', fg: PALETTE.tintaMuted, bg: PALETTE.paper, min: 4.5 },

  /* Cada neón: como texto sobre negro, y como fondo con letra negra encima. */
  ...NEONS.flatMap((key) => [
    { label: `${key} sobre surface (texto)`, fg: PALETTE[key], bg: PALETTE.surface, min: 4.5 },
    { label: `${key} sobre surface-card (texto)`, fg: PALETTE[key], bg: PALETTE.surfaceCard, min: 4.5 },
    { label: `tinta sobre ${key} (banda, panel, botón)`, fg: PALETTE.tinta, bg: PALETTE[key], min: 4.5 },
  ]),
  /* Sobre rojo, SOLO tinta: tinta-muted no llega (ver FORBIDDEN). */
  { label: 'tinta-muted sobre cyan', fg: PALETTE.tintaMuted, bg: PALETTE.cyan, min: 4.5 },
  { label: 'tinta-muted sobre acid', fg: PALETTE.tintaMuted, bg: PALETTE.acid, min: 4.5 },
  { label: 'paper sobre tinta (etiquetas, botón oscuro)', fg: PALETTE.paper, bg: PALETTE.tinta, min: 4.5 },
]

/*
 * Pares que el sitio NO usa a propósito, medidos para que la regla tenga su
 * número: el blanco sobre rojo y el rojo sobre blanco no llegan a 4.5:1.
 */
const FORBIDDEN = [
  { label: 'paper sobre red (prohibido)', fg: PALETTE.paper, bg: PALETTE.red },
  { label: 'tinta-muted sobre red (prohibido)', fg: PALETTE.tintaMuted, bg: PALETTE.red },
]

let failed = false
console.log('check:contrast — ratios reales (WCAG AA texto normal >= 4.5:1)\n')
for (const { label, fg, bg, min } of PAIRS) {
  const ratio = contrastRatio(fg, bg)
  const ok = ratio >= min
  if (!ok) failed = true
  console.log(`  ${ok ? 'OK  ' : 'FAIL'} ${ratio.toFixed(2)}:1  ${label}`)
}

console.log('\n  Pares prohibidos (no se usan; se miden para que la regla tenga su número):')
for (const { label, fg, bg } of FORBIDDEN) {
  console.log(`  --   ${contrastRatio(fg, bg).toFixed(2)}:1  ${label}`)
}

if (failed) {
  console.error('\ncheck:contrast — al menos un par no alcanza 4.5:1. Corrígelo antes de afirmarlo.')
  process.exit(1)
}
console.log(`\ncheck:contrast — ${PAIRS.length} pares, todos cumplen AA.`)
