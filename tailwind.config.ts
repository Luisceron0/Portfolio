import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        /*
         * RF-110 v6: Ink & Neon. Negro, blanco y TRES neones, nada más.
         *
         *   - Fondos y sombras en negro; texto principal en blanco.
         *   - Rojo carrera, cian eléctrico y amarillo ácido son los únicos
         *     colores. Sin grises de relleno ni degradados luminosos.
         *
         * Reglas que el contraste obliga (medidas en `npm run check:contrast`):
         *   - Sobre ROJO la letra es SIEMPRE negra pura (5.2:1); ni el blanco
         *     (3.8:1) ni tinta.muted (3.5:1) llegan. Tampoco rojo sobre blanco.
         *   - Sobre cian y amarillo, letra negra. Como texto, los tres neones
         *     solo van sobre negro.
         *   - `ink.muted` es el único gris, para texto secundario largo sobre
         *     negro: un blanco apagado, no un gris intermedio.
         *
         * Si cambias un hex, cámbialo también en scripts/check-contrast.mjs.
         */
        surface: {
          DEFAULT: '#0A0A0C', // fondo
          card: '#050505', // relleno de paneles y tarjetas
        },
        /** Superficie blanca (hojas, títulos, campos). Encima, letra `tinta`. */
        paper: '#FFFFFF',
        ink: {
          DEFAULT: '#FFFFFF', // texto principal sobre negro
          muted: '#C9C9D1', // texto secundario largo, SOLO sobre negro
        },
        /** Letra negra sobre blanco y sobre los neones. */
        tinta: {
          DEFAULT: '#050505',
          muted: '#2E2E36',
        },
        red: '#FF1E27',
        cyan: '#00F0FF',
        acid: '#FFE600',
      },
      fontFamily: {
        /*
         * D-05 (RF-110 v6). Cuatro voces, las tres web autoalojadas con
         * next/font/local (mismo origen: `font-src 'self'` no cambia), OFL:
         *   - sans: lectura, del sistema (cero bytes).
         *   - display: Archivo Black, ancha y negra, para titulares.
         *   - mono: JetBrains Mono 400 y 700, datos, etiquetas y contadores.
         *   - graffiti: Sedgwick Ave Display, SOLO acentos grandes (números
         *     de sección, el MENÚ vertical): nunca texto de lectura.
         */
        sans: ['var(--font-sans)', 'Helvetica', 'Arial', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
        display: ['var(--font-display)', 'Arial Black', 'sans-serif'],
        graffiti: ['var(--font-graffiti)', 'var(--font-display)', 'sans-serif'],
      },
      maxWidth: {
        content: '72rem',
      },
      letterSpacing: {
        /* Etiquetas y botones: mayúsculas con aire. */
        tag: '0.08em',
      },
      /*
       * Sin esquinas redondeadas: las formas se cortan en diagonal. El override
       * evita que un `rounded-*` olvidado reintroduzca una curva.
       */
      borderRadius: {
        none: '0',
        sm: '0',
        DEFAULT: '0',
        md: '0',
        lg: '0',
        xl: '0',
        '2xl': '0',
        '3xl': '0',
        full: '0',
      },
    },
  },
  plugins: [],
}

export default config
