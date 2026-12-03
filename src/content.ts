/**
 * Contenido del sitio. Fuente única de verdad, en español e inglés.
 *
 * Regla 2 de .github/copilot-instructions.md: el dueño edita ESTE archivo, no
 * va a buscar strings dentro de los componentes. Ningún componente puede
 * contener copy visible al usuario.
 *
 * Regla 3: ninguna afirmación sin enlace que la respalde. Si un dato todavía no
 * se puede respaldar, se escribe como `[PENDIENTE: ...]` y nunca se inventa.
 * `scripts/check-pending.mjs` falla si queda alguno antes de un despliegue.
 *
 * RF-109: cada texto visible es un `Localized`, es decir, un objeto con `es` y
 * `en` obligatorios. Olvidar una traducción es un error de tipo en tiempo de
 * compilación, no un hueco silencioso que se descubre en producción.
 *
 * FUENTES DE ESTE ARCHIVO (nada aquí es inventado):
 *  - Perfil, experiencia, formación, certificaciones y habilidades: los hechos
 *    verificados por el dueño (2026-11-14, SRS v1.4). El CV (cv/*.yaml) usa
 *    EXACTAMENTE los mismos textos: si cambia uno, cambia el otro.
 *  - Proyectos: el código de cada repo, leído en un commit fijo y
 *    enlazado con permalinks (ver REPO y COMMIT más abajo), y las URLs en vivo
 *    verificadas antes de escribirlas aquí.
 *
 * NOTA DE ESTILO: no se usan rayas largas en el copy visible. Se prefieren
 * comas, dos puntos o paréntesis.
 */

// ---------------------------------------------------------------------------
// Idioma
// ---------------------------------------------------------------------------

export const LOCALES = ['es', 'en'] as const
export type Locale = (typeof LOCALES)[number]

/** Idioma por defecto (D-06 de la SRS del portafolio: español primero). */
export const DEFAULT_LOCALE: Locale = 'es'

/** Un texto visible. Ambos idiomas son obligatorios: falta uno, no compila. */
export type Localized = Readonly<Record<Locale, string>>

/** Una lista de textos visibles, en ambos idiomas. */
export type LocalizedList = Readonly<Record<Locale, readonly string[]>>

/**
 * Normaliza cualquier valor de entrada a un idioma soportado.
 * Un `?lang=` desconocido, vacío o manipulado cae al idioma por defecto: nunca
 * produce una página en blanco (criterio de aceptación de RF-109).
 */
export function toLocale(value: unknown): Locale {
  return LOCALES.includes(value as Locale) ? (value as Locale) : DEFAULT_LOCALE
}

/** Etiqueta del atributo `lang` del documento, por idioma. */
export const HTML_LANG: Readonly<Record<Locale, string>> = {
  es: 'es',
  en: 'en',
}

// ---------------------------------------------------------------------------
// Mecanismo [PENDIENTE]
// ---------------------------------------------------------------------------

/** Marca de dato aún no aportado por el dueño. Convención del glosario de la SRS. */
export type Pending = `[PENDIENTE: ${string}]`

/** Un valor que puede estar todavía sin resolver. */
export type MaybePending<T extends string = string> = T | Pending

export function isPending(value: string | null | undefined): value is Pending {
  return typeof value === 'string' && value.startsWith('[PENDIENTE:')
}

/**
 * Devuelve el valor solo si está resuelto. Los componentes usan esto para NO
 * renderizar un enlace roto ni una afirmación sin respaldo.
 */
export function resolved(value: string | null | undefined): string | null {
  return typeof value === 'string' && value.length > 0 && !isPending(value) ? value : null
}

// ---------------------------------------------------------------------------
// Tipos
// ---------------------------------------------------------------------------

export interface ExternalLink {
  /** Texto del enlace. Regla 4: nombra el recurso exacto, nunca "Ver más". */
  label: Localized
  /**
   * Destino. Puede ser un solo valor, o uno por idioma cuando existe de verdad
   * una versión localizada (verificada con HTTP 200, no supuesta).
   */
  href: MaybePending | Readonly<Record<Locale, MaybePending>>
}

/** Resuelve el destino de un enlace para un idioma concreto. */
export function linkHref(link: ExternalLink, locale: Locale): MaybePending {
  return typeof link.href === 'string' ? link.href : link.href[locale]
}

export interface ProjectImage {
  src: MaybePending
  /** Texto alternativo descriptivo. Requisito de accesibilidad WCAG AA. */
  alt: Localized
  /**
   * Dimensiones reales del archivo. Solo hace falta declararlas cuando NO son
   * las 1280x577 del resto de capturas: el componente reserva el espacio con
   * estos números, así que un valor que no coincide con el PNG produce un salto
   * de maquetación al cargar la imagen (CLS), que es justo lo que Lighthouse CI
   * mide en el gate. Si recortas una captura, actualiza esto en el mismo commit.
   */
  width?: number
  height?: number
}


/**
 * Identificadores de los proyectos (RF-102/RF-111). Son también el
 * segmento de su URL: `/casos/<slug>`. El orden de este array NO es el orden de
 * la página; ese lo manda `projectCases`.
 */
export const CASE_SLUGS = [
  'carelink',
  'seg',
  'elevaforge',
  'tributary',
  'koa',
  'sitio-ips-san-jose',
  'radiografias-ips-san-jose',
] as const
export type CaseSlug = (typeof CASE_SLUGS)[number]

/** Nombre visible de cada caso: nombre propio, igual en los dos idiomas. */
export const CASE_NAMES: Readonly<Record<CaseSlug, string>> = {
  carelink: 'CareLink',
  elevaforge: 'ElevaForge',
  tributary: 'Tributary',
  koa: 'KOA',
  seg: 'SEG',
  'sitio-ips-san-jose': 'Sitio IPS San José',
  'radiografias-ips-san-jose': 'rx-gmail-pdf',
}

/**
 * Un punto de un pilar de "Qué hago", con los casos que lo demuestran. Un punto
 * sin caso que lo respalde lleva `pending` (regla 3: ninguna afirmación sin
 * enlace).
 */
export interface PillarPoint {
  label: Localized
  cases: readonly CaseSlug[]
  pending?: Pending
}

export interface Pillar {
  id: string
  title: Localized
  lead: Localized
  points: readonly PillarPoint[]
}

export interface TimelineEntry {
  id: string
  kind: 'trabajo' | 'estudio'
  title: Localized
  /** Nombre de la organización: no se traduce. */
  organization: string
  location: Localized
  period: Localized
  highlights: LocalizedList
}

export interface SkillGroup {
  label: Localized
  /** Nombres de tecnologías: no se traducen, salvo los idiomas. */
  items: LocalizedList
}

export interface CvDownload {
  language: Locale
  /** Etiqueta explícita del idioma: RF-103 prohíbe adivinar el del visitante. */
  label: Localized
  href: MaybePending
  fileName: string
}

export interface NavItem {
  label: Localized
  href: string
}

// ---------------------------------------------------------------------------
// Sitio
// ---------------------------------------------------------------------------

export const site = {
  /**
   * Origen del sitio. T-104: cualquier URL absoluta del servidor sale de AQUÍ,
   * JAMÁS del header `Host`. Es la única línea que hay que tocar el día que
   * exista un dominio propio: `metadataBase`, la canónica, los `hreflang` y la
   * URL de Open Graph se derivan todas de este valor.
   *
   * Es la URL de Vercel, no un dominio propio, y es la estrategia acordada en
   * `tasks/todo.md` (Fase 0): desplegar primero, registrar el dominio con la
   * URL real ya funcionando, apuntar el DNS después. Estuvo como [PENDIENTE]
   * mientras no había NINGUNA URL verificada; ahora sí la hay (HTTP 200
   * comprobado), y dejarla como pendiente significaba emitir metadatos con
   * URLs relativas y ningún canónico absoluto en un sitio que ya está en
   * producción, que es peor que declarar el origen que de verdad sirve la
   * página.
   *
   * Sin barra final: `new URL()` la añade donde hace falta, y duplicarla
   * genera canónicas con `//`.
   */
  url: 'https://portfolio-luisceron.vercel.app' as MaybePending,
  /**
   * RF-112: título ≤60 y descripción ≤155 caracteres por idioma (lo mide
   * e2e/seo.spec.ts). Palabras clave: AppSec, DevSecOps, arquitectura segura,
   * modelado de amenazas, OWASP, full-stack, Java, Python.
   */
  title: {
    es: 'Luis Cerón | Ingeniero AppSec y DevSecOps, Full-Stack',
    en: 'Luis Cerón | Application Security Engineer, DevSecOps',
  } satisfies Localized,
  description: {
    es: 'Ingeniero de seguridad de aplicaciones (AppSec): arquitectura segura, modelado de amenazas, OWASP y DevSecOps. Full-stack con Java, Python y React.',
    en: 'Application Security Engineer (AppSec): secure architecture, threat modeling, OWASP and DevSecOps. Full-stack engineer with Java, Python and React.',
  } satisfies Localized,
} as const

/** RF-108/109: navegación interna y selector de idioma. */
export const nav = {
  brand: 'LC',
  /**
   * Anclas con nombres buscables (SRS v1.4, RF-112), en el orden de la página.
   * Las páginas de caso las convierten en `/#ancla` (ver `homeAnchor`).
   */
  items: [
    { label: { es: 'WHOAMI', en: 'WHOAMI' }, href: '#seguridad' },
    { label: { es: 'Proyectos', en: 'Projects' }, href: '#casos' },
    { label: { es: 'Cómo trabajo', en: 'How I work' }, href: '#proceso' },
    { label: { es: 'Experiencia', en: 'Experience' }, href: '#experiencia' },
    { label: { es: 'Habilidades', en: 'Skills' }, href: '#habilidades' },
    { label: { es: 'Formación', en: 'Education' }, href: '#formacion' },
    { label: { es: 'Contacto', en: 'Contact' }, href: '#contacto' },
  ] satisfies readonly NavItem[],
  language: {
    /** Etiqueta accesible del grupo de botones de idioma. */
    label: { es: 'Idioma', en: 'Language' } satisfies Localized,
    /** Texto alternativo que anuncia a dónde lleva cada opción. */
    switchTo: {
      es: 'Ver esta página en español',
      en: 'View this page in English',
    } satisfies Localized,
  },
} as const

// ---------------------------------------------------------------------------
// RF-101 — Hero
// ---------------------------------------------------------------------------

export const hero = {
  /** Nombre propio: idéntico en ambos idiomas. */
  name: 'Luis Alejandro Cerón Muñoz',
  /**
   * Titular del rol (SRS v1.4). Es el mismo texto que el `headline` del CV y
   * que el `jobTitle` del JSON-LD: si cambia aquí, cambia allí.
   *
   * Las cintas cruzadas de page.tsx lo parten por "|", así que cada disciplina
   * va separada por esa barra.
   *
   * OJO: esto se renderiza encima del titular, así que cuenta para el
   * presupuesto vertical de RF-101 (hero completo en 375x667). Si lo alargas,
   * verifica `e2e/landing.spec.ts` antes de darlo por bueno.
   */
  role: {
    es: 'Ingeniero de Seguridad de Aplicaciones | Arquitectura Segura | DevSecOps',
    en: 'Application Security Engineer | Secure Software Architecture | DevSecOps',
  } satisfies Localized,
  /**
   * RF-101: la propuesta de valor, en una frase. Sin absolutos de seguridad
   * ("imposible de vulnerar", "100 % seguro"): la seguridad se decide y se
   * verifica, no se promete.
   *
   * La longitud NO es libre: e2e/landing.spec.ts mide que el hero completo
   * entre en 375x667. Si alargas esto, ese test falla. Es intencionado.
   */
  pitch: {
    es: 'Ingeniero de software enfocado en seguridad: hago aplicaciones que protegen los datos de las personas desde la base.',
    en: 'Software engineer focused on security: I build applications that protect people\'s data from the ground up.',
  } satisfies Localized,
  /**
   * Línea de apoyo: el desarrollo como evidencia de la seguridad. Nombra solo
   * el stack que aparece en los proyectos (decisión del dueño,
   * 2026-11-14). Python/Django volvió el 2026-11-19: lo respaldan SEG
   * (Django 5.2) y la Alcaldía (Django REST Framework).
   */
  support: {
    es: 'Construyo el software que aseguro: full-stack con Java/Spring Boot, Python/Django, React/Next.js y PostgreSQL.',
    en: 'I build the software I secure: full-stack with Java/Spring Boot, Python/Django, React/Next.js and PostgreSQL.',
  } satisfies Localized,
  location: {
    es: 'Pasto, Nariño, Colombia',
    en: 'Pasto, Nariño, Colombia',
  } satisfies Localized,
  availability: {
    es: 'Híbrido en Medellín o Bogotá · Relocalización a Alemania o España',
    en: 'Hybrid in Medellín or Bogotá · Relocation to Germany or Spain',
  } satisfies Localized,
  /** CTA principal: lleva a la sección Proyectos de esta misma página. */
  casesCta: {
    label: { es: 'Ver proyectos', en: 'View projects' },
    href: '#casos',
  } satisfies ExternalLink,
  /**
   * CTA secundario: descarga directa del CV en el idioma de la página. El otro
   * idioma sigue disponible en la sección de CV.
   */
  cvCta: {
    label: { es: 'Descargar CV', en: 'Download CV' },
    href: { es: '/cv/luis-ceron-cv-es.pdf', en: '/cv/luis-ceron-cv-en.pdf' },
  } satisfies ExternalLink,
  /** RF-105: visible sin pasar del hero. Enlace al perfil, no a un repo suelto. */
  githubLink: {
    label: { es: 'GitHub', en: 'GitHub' },
    href: 'https://github.com/Luisceron0',
  } satisfies ExternalLink,
  linkedinLink: {
    label: { es: 'LinkedIn', en: 'LinkedIn' },
    href: 'https://www.linkedin.com/in/luis-ceronmunoz',
  } satisfies ExternalLink,
  /**
   * Menú de pausa del hero, al estilo de P3R. Son las mismas anclas de la nav
   * más la del CV: no introduce destinos nuevos. Va DEBAJO de los CTA, así que
   * no consume el presupuesto vertical de RF-101.
   */
  menu: {
    title: { es: 'Menú', en: 'Menu' } satisfies Localized,
    label: { es: 'Ir a una sección', en: 'Jump to a section' } satisfies Localized,
    extra: { label: { es: 'CV', en: 'CV' }, href: '#cv' } satisfies NavItem,
    hint: { es: 'Elige una sección', en: 'Choose a section' } satisfies Localized,
  },
} as const

// ---------------------------------------------------------------------------
// RF-106 — Perfil profesional
// ---------------------------------------------------------------------------

export const profile = {
  heading: { es: 'Perfil', en: 'Profile' } satisfies Localized,
  /**
   * TONO (decisión del dueño, 2026-11-14, SRS v1.4): primera persona IMPLÍCITA,
   * sin pronombre ("Reviso…", "Diseño…", nunca "yo"). En inglés, estilo de CV
   * sin pronombre ("Review…", "Design…"). Sustituye a la decisión anterior de un
   * texto impersonal: no la reviertas sin hablar con el dueño.
   *
   * TONO (2026-12-03): claridad sobre promesas. Qué hago, cómo y en qué se
   * sostienen los resultados, sin cifras del momento (van a mejorar). Al
   * visitante se le habla en forma impersonal, ni tú ni usted.
   *
   * Es una adaptación del "Perfil" del CV (cv/*.yaml): mismos hechos, sin
   * añadir ninguno. Si cambian los HECHOS de uno, se revisa el otro.
   *
   * Vocabulario fijo en todo el sitio y el CV: "modelado de amenazas" (nunca
   * "análisis de amenazas"), "threat modeling" en inglés.
   */
  summary: {
    es: [
      'Soy ingeniero de software enfocado en seguridad de aplicaciones. Desde 2023 desarrollo y mantengo sistemas web para salud, comercio y sector público, y en cada uno respondo por la seguridad: cómo se protegen los datos y quién puede acceder a qué.',
      'Lo que hago empieza antes del código: listo los datos sensibles, por dónde viajan y quién podría abusar del sistema. Con eso decido dónde va cada control (base de datos, servidor o consulta) y dejo escrito el porqué. Después, la integración continua revisa cada cambio y lo detiene si encuentra código o dependencias con fallas conocidas.',
      'Sostengo cada resultado con evidencia que se puede revisar: pruebas automatizadas, pruebas contra el sistema en ejecución y auditorías propias que documentan también lo que sigue abierto. Los casos enlazan esa evidencia cuando el repositorio es público.',
      'En curso: Especialización en Seguridad de la Información. Inglés C1.',
    ],
    en: [
      'I am a software engineer focused on application security. Since 2023 I have been building and maintaining web systems for healthcare, commerce and the public sector, and on each one I answer for security: how data is protected and who can access what.',
      'What I do starts before the code: I list the sensitive data, where it travels and who could abuse the system. That tells me where each control goes (database, server or query), and I write down why. Then continuous integration checks every change and stops it if it finds code or dependencies with known flaws.',
      'I back every result with evidence that can be reviewed: automated tests, tests against the running system and self-audits that also document what is still open. The cases link that evidence when the repository is public.',
      'In progress: Postgraduate Specialization in Information Security. English C1.',
    ],
  } satisfies LocalizedList,
} as const

// ---------------------------------------------------------------------------
// "Qué hago": tres pilares de igual peso (SRS v1.4)
// ---------------------------------------------------------------------------

export const pillars = {
  heading: { es: 'WHOAMI (Qué hago)', en: 'WHOAMI (What I do)' } satisfies Localized,
  /** Rótulo de los enlaces a casos que respaldan cada punto. */
  evidenceLabel: { es: 'Lo demuestra', en: 'Shown in' } satisfies Localized,
  items: [
    {
      id: 'seguridad-aplicaciones',
      title: { es: 'Seguridad de aplicaciones', en: 'Application security' },
      lead: {
        es: 'Identificar qué puede fallar y quién podría abusar, y comprobarlo con pruebas de ataque reales.',
        en: 'Find what can fail and who could abuse it, and check it with real attack tests.',
      },
      points: [
        {
          label: { es: 'Modelado de amenazas', en: 'Threat modeling' },
          cases: ['seg', 'tributary', 'carelink'],
        },
        {
          label: {
            es: 'OWASP Top 10 y ASVS: inyección, XXE, control de acceso roto, pruebas con ZAP y sqlmap',
            en: 'OWASP Top 10 and ASVS: injection, XXE, broken access control, ZAP and sqlmap testing',
          },
          cases: ['seg', 'tributary', 'carelink'],
        },
        {
          label: {
            es: 'Controles de acceso: RBAC, autorización revalidada en cada petición',
            en: 'Access control: RBAC, authorization revalidated on every request',
          },
          cases: ['carelink', 'tributary', 'elevaforge'],
        },
        {
          label: {
            es: 'Revisión de dependencias (SCA) y SAST como gates de CI',
            en: 'Dependency review (SCA) and SAST as CI gates',
          },
          cases: ['seg', 'tributary', 'koa'],
        },
      ],
    },
    {
      id: 'arquitectura-segura',
      title: { es: 'Arquitectura segura', en: 'Secure architecture' },
      lead: {
        es: 'Cada control en la capa más baja posible, para que ningún camino lo salte por accidente.',
        en: 'Each control at the lowest possible layer, so no path skips it by accident.',
      },
      points: [
        {
          label: { es: 'Aislamiento multi-tenant', en: 'Multi-tenant isolation' },
          cases: ['carelink'],
        },
        {
          label: {
            es: 'Arquitectura hexagonal verificada en CI y borde con WAF',
            en: 'Hexagonal architecture enforced in CI and a WAF at the edge',
          },
          cases: ['seg', 'tributary'],
        },
        {
          label: {
            es: 'Criptografía aplicada: AES-256-GCM por tenant, crypto-shredding',
            en: 'Applied cryptography: per-tenant AES-256-GCM, crypto-shredding',
          },
          cases: ['carelink', 'tributary'],
        },
        {
          label: {
            es: 'ADRs versionados con alternativas descartadas',
            en: 'Versioned ADRs with discarded alternatives',
          },
          cases: ['seg', 'tributary', 'elevaforge'],
        },
        {
          label: {
            es: 'Deny-by-default: Row Level Security sin políticas para anon ni authenticated',
            en: 'Deny-by-default: Row Level Security with no policies for anon or authenticated',
          },
          cases: ['elevaforge'],
        },
      ],
    },
    {
      id: 'ingenieria-full-stack',
      title: { es: 'Ingeniería full-stack', en: 'Full-stack engineering' },
      lead: {
        es: 'Construir el sistema completo permite decidir la seguridad en cada capa, no solo revisarla al final.',
        en: 'Building the whole system makes it possible to decide security at every layer, not just review it at the end.',
      },
      points: [
        { label: { es: 'Java · Spring Boot', en: 'Java · Spring Boot' }, cases: ['carelink', 'tributary'] },
        {
          label: { es: 'React · Next.js', en: 'React · Next.js' },
          cases: ['elevaforge', 'carelink', 'tributary'],
        },
        {
          label: { es: 'PostgreSQL', en: 'PostgreSQL' },
          cases: ['carelink', 'tributary', 'elevaforge'],
        },
        { label: { es: 'Python · Django', en: 'Python · Django' }, cases: ['seg'] },
        { label: { es: 'Astro · TypeScript', en: 'Astro · TypeScript' }, cases: ['koa', 'sitio-ips-san-jose'] },
        { label: { es: 'Docker · CI/CD', en: 'Docker · CI/CD' }, cases: ['carelink', 'tributary'] },
      ],
    },
  ] satisfies readonly Pillar[],
} as const

// ---------------------------------------------------------------------------
// RF-106 — Trayectoria (más reciente primero)
// ---------------------------------------------------------------------------

export const timeline = {
  heading: { es: 'Experiencia', en: 'Experience' } satisfies Localized,
  intro: {
    es: 'Resumen de la experiencia laboral, el mismo del CV descargable. Más de 3 años como contratista, outsourcing y freelance desde marzo de 2023.',
    en: 'Summary of my work experience, the same as in the downloadable CV. More than 3 years as a contractor, through outsourcing and freelance since March 2023.',
  } satisfies Localized,
  /**
   * Solo trabajo, más reciente primero (la formación tiene su propia sección).
   *
   * Fechas: siempre "Mmm AAAA a Mmm AAAA" o "Mmm AAAA a la actualidad", sin
   * rayas (check:dashes). El CV usa exactamente el mismo formato.
   *
   * Estación de Servicio Kennedy y el freelance van separados, con su
   * dedicación explícita (tiempo completo / tiempo parcial): decisión del
   * dueño del 2026-11-19, que reemplaza el agrupamiento del 2026-11-14.
   */
  entries: [
    {
      /*
       * Fuentes (revisadas el 2026-11-19 en clones de solo lectura, sin copiar
       * archivos a este repo):
       *  - Sitio institucional: repo privado del sitio de la IPS. 47 commits:
       *    37 de Luis y 10 de Jhonatan (`git shortlog -sne --all`), así que va
       *    "en equipo de 2". Lo de Luis según `git log --author`: autenticación
       *    del panel (Better Auth), PQRS, sedes, middleware, cabeceras de
       *    seguridad, retención y la CI (gitleaks, regla estática de SQL, audit).
       *    En producción: el dominio público responde con la app nueva
       *    (HTTP 200, comprobado el 2026-11-19).
       *  - Rol formal confirmado por Luis (2026-11-19): Ingeniero de Software.
       *    Trabajo en equipo con Jhonatan confirmado. El panel tiene una sola
       *    cuenta creada: sin cifras de uso que publicar.
       *  - rx-gmail-pdf: repo privado de rx-gmail-pdf, 80 de 80 commits
       *    de Luis. Pendiente de puesta en producción (decisión institucional).
       * Repos privados: no se enlazan.
       */
      id: 'ips-san-jose',
      kind: 'trabajo',
      title: {
        es: 'Ingeniero de Software (contrato por proyecto)',
        en: 'Software Engineer (project-based contract)',
      },
      organization: 'I.P.S. San José',
      location: {
        es: 'Villagarzón, Putumayo, Colombia',
        en: 'Villagarzón, Putumayo, Colombia',
      },
      period: { es: 'Sep 2026 a Nov 2026', en: 'Sep 2026 to Nov 2026' },
      highlights: {
        es: [
          'Construí, en un equipo de 2, el sitio institucional y su panel de administración, hoy en producción: el inicio de sesión del panel, el trámite completo de PQRS, las sedes y la retención de datos (Astro, Cloudflare Workers, D1, Better Auth).',
          'Hice una herramienta que toma las radiografías que llegan por correo y las deja en PDF sin alterar la imagen: solo acepta remitentes verificados (DKIM y DMARC) y comprueba con SHA-256 que la imagen del PDF es idéntica a la original.',
          'Añadí revisiones de seguridad automáticas a cada cambio del sitio, para que no entren secretos, consultas SQL inseguras ni dependencias con fallas conocidas, y corregí los hallazgos de una auditoría propia (gitleaks, regla estática de SQL, pnpm audit, cobertura).',
          'Administré las bases de datos, construí un gestor de inventario y automatizaciones internas, y empecé un visor de imágenes médicas DICOM (en desarrollo).',
        ],
        en: [
          'Built, in a team of 2, the institutional website and its admin panel, now in production: panel sign-in, the full patient request (PQRS) process, locations and data retention (Astro, Cloudflare Workers, D1, Better Auth).',
          'Built a tool that takes the X-rays arriving by email and turns them into PDFs without altering the image: it only accepts verified senders (DKIM and DMARC) and checks with SHA-256 that the image in the PDF is identical to the original.',
          'Added automatic security checks to every change on the site, so secrets, unsafe SQL and dependencies with known flaws cannot get in, and fixed the findings of an internal audit (gitleaks, a static SQL rule, pnpm audit, coverage).',
          'Managed the databases, built an inventory manager and internal automations, and started a DICOM medical imaging viewer (in progress).',
        ],
      },
    },
    {
      /*
       * Datos confirmados por Luis (2026-11-19): sistema codesarrollado entre 2
       * personas; Luis lo desplegó en el servidor de la entidad (Apache) con
       * configuración de producción. El repo público JhonatanDV/Alcaldia es una
       * versión ANTERIOR: no se enlaza ni se sacan conclusiones de su código.
       * No se afirma prevención de SQLi ni consultas parametrizadas aquí.
       */
      id: 'alcaldia',
      kind: 'trabajo',
      title: {
        es: 'Practicante de Ingeniería de Software Full-Stack',
        en: 'Full-Stack Software Engineering Intern',
      },
      organization: 'Alcaldía de Pasto',
      location: { es: 'Pasto, Colombia', en: 'Pasto, Colombia' },
      period: { es: 'Oct 2025 a Dic 2025', en: 'Oct 2025 to Dec 2025' },
      highlights: {
        es: [
          'Desarrollé, en un equipo de 2, un sistema para gestionar el mantenimiento de los equipos de la Alcaldía, y lo instalé en su servidor con una configuración segura: secretos fuera del código, modo de depuración apagado, HTTPS y solo orígenes de confianza (Django REST, Next.js, MySQL, JWT, Apache).',
          'El sistema quedó entregado y funcionando dentro de los 3 meses de la práctica, con reportes en PDF y Excel.',
        ],
        en: [
          'Built, in a team of 2, a system to manage maintenance of the municipality’s equipment, and installed it on its server with a secure setup: secrets out of the code, debug mode off, HTTPS and trusted origins only (Django REST, Next.js, MySQL, JWT, Apache).',
          'The system was delivered and running within the 3 months of the internship, with PDF and Excel reports.',
        ],
      },
    },
    {
      /*
       * ElevaForge aparece también como caso de seguridad (`projectCases`).
       * Cargo "Cofundador y CTO": indicado por Luis el 2026-11-19.
       */
      id: 'elevaforge',
      kind: 'trabajo',
      title: {
        es: 'Cofundador y CTO (arquitectura y seguridad)',
        en: 'Co-Founder and CTO (architecture and security)',
      },
      organization: 'ElevaForge',
      location: { es: 'Remoto', en: 'Remote' },
      period: { es: 'Jun 2025 a la actualidad', en: 'Jun 2025 to present' },
      highlights: {
        es: [
          'Cofundé un estudio de software de 3 ingenieros y asumí las decisiones de arquitectura; cada una queda escrita con su porqué y las opciones descartadas (ADR).',
          'Diseñé el acceso a los datos cerrado por defecto: la base de datos no responde a nadie desde el navegador y todo pasa por el servidor (Row Level Security sin políticas para anon ni authenticated).',
          'Dirigí la migración del sitio corporativo de Angular a Next.js 14 y construí elevaforge.com, su panel de administración multi-cuenta y los demos KOA (landing y tienda).',
          'Hice que cada cambio pase por revisiones automáticas antes de publicarse: búsqueda de secretos, calidad de código, pruebas y pruebas de punta a punta; en los demos KOA, además, análisis de código y de dependencias (gitleaks, Playwright, CodeQL, audit-ci, npm audit, Lighthouse CI).',
        ],
        en: [
          'Co-founded a 3-engineer software studio and owned the architecture decisions; each one is written down with its reasoning and the discarded options (ADRs).',
          'Designed data access closed by default: the database answers no one from the browser and everything goes through the server (Row Level Security with no policies for anon or authenticated).',
          'Led the migration of the corporate site from Angular to Next.js 14 and built elevaforge.com, its multi-account admin panel and the KOA demos (landing page and store).',
          'Made every change go through automatic checks before release: secret scanning, code quality, tests and end-to-end tests; on the KOA demos, code and dependency analysis as well (gitleaks, Playwright, CodeQL, audit-ci, npm audit, Lighthouse CI).',
        ],
      },
    },
    {
      /*
       * Tiempo completo, confirmado por Luis el 2026-11-19. Respaldado por una
       * constancia laboral formal del negocio.
       */
      id: 'eds-kennedy',
      kind: 'trabajo',
      title: {
        es: 'Contratista de TI y Sistemas (tiempo completo)',
        en: 'IT and Systems Contractor (full-time)',
      },
      organization: 'Estación de Servicio Kennedy',
      location: { es: 'Pasto, Colombia', en: 'Pasto, Colombia' },
      period: { es: 'Mar 2023 a Mar 2026', en: 'Mar 2023 to Mar 2026' },
      highlights: {
        es: [
          'Desarrollé y mantuve durante tres años los sistemas de información de una estación de servicio en funcionamiento.',
          'Administré las bases de datos y mejoré el control de inventario y ventas, del que dependían la caja y el abastecimiento.',
        ],
        en: [
          'Developed and maintained the information systems of an operating fuel station for three years.',
          'Managed the databases and improved inventory and sales control, which the till and fuel supply depended on.',
        ],
      },
    },
    {
      /*
       * Tiempo parcial, confirmado por Luis el 2026-11-19. Parte del trabajo está
       * bajo confidencialidad: se describe por tipo de trabajo, nunca por cliente.
       */
      id: 'freelance',
      kind: 'trabajo',
      title: {
        es: 'Desarrollador de Software Full-Stack (tiempo parcial)',
        en: 'Full-Stack Software Developer (part-time)',
      },
      organization: 'Freelance',
      location: { es: 'Remoto', en: 'Remote' },
      period: { es: 'Mar 2023 a la actualidad', en: 'Mar 2023 to present' },
      highlights: {
        es: [
          'Evalué la seguridad de la información de más de 10 clínicas privadas y pymes, a través de firmas de outsourcing: quién accede a qué, qué queda registrado y cómo se custodian los datos.',
          'En paralelo a la carrera, proyectos de frontend, backend y automatización: migraciones de datos a SAP y Oracle NetSuite, CRM y reportes (Salesforce, HubSpot, Odoo, Python, PostgreSQL).',
        ],
        en: [
          'Assessed the information security of more than 10 private clinics and SMEs, through outsourcing firms: who accesses what, what gets logged and how data is kept.',
          'Alongside my degree, frontend, backend and automation projects: data migrations to SAP and Oracle NetSuite, CRM and reporting (Salesforce, HubSpot, Odoo, Python, PostgreSQL).',
        ],
      },
    },
  ] satisfies readonly TimelineEntry[],
} as const

// ---------------------------------------------------------------------------
// RF-102 / RF-111 — Proyectos (el número sale de projectCases.length)
// ---------------------------------------------------------------------------

/**
 * Enlaces a código: SIEMPRE a un commit fijo (permalink), nunca a `main`. Un
 * enlace a una línea de `main` apunta a otra cosa en cuanto alguien edita el
 * archivo; uno a un commit sigue señalando el código que respalda la frase.
 *
 * Commits revisados el 2026-11-14 (clon de solo lectura, sin tocar los repos).
 * Para actualizar un caso: volver a leer el archivo en el commit nuevo, comprobar
 * que las líneas siguen diciendo lo mismo y cambiar el hash aquí.
 */
const REPO = {
  carelink: 'https://github.com/Luisceron0/CareLink',
  tributary: 'https://github.com/Luisceron0/Tributary',
  elevaforge: 'https://github.com/Luisceron0/ElevaForge',
  koaLanding: 'https://github.com/luisCeron0Portfolio/koa-landing',
  koaStore: 'https://github.com/luisCeron0Portfolio/koa-store',
  portfolio: 'https://github.com/Luisceron0/Portfolio',
  seg: 'https://github.com/grupogpsi12/SEG',
} as const

const COMMIT = {
  carelink: 'b61a8aa54785235519e52a8d2aedee20c1ecea5f',
  tributary: '725be9809f59c09929675db439db380fcdd0f621',
  elevaforge: '5be5d7d3e4bec4718aaa7472baa37dad201d6a47',
  koaLanding: '56102f12d296e85b9379c55b5b0018364c801977',
  koaStore: '6959769afc9a635d8c07f4a4b4c6956b9b198c56',
  portfolio: '07fbce5cc71bf10884bcf65947cab35d3c66a76f',
  // SEG revisado el 2026-11-19. Las métricas de auditoria/metricas.json se
  // midieron sobre el commit 5fa3f32 (campo `commit_auditado`).
  seg: '63bef202f39b517b9667b842d42196fe021411f7',
} as const

type RepoKey = keyof typeof REPO

/**
 * Enlace a un archivo (y opcionalmente a un rango de líneas) en su commit fijo.
 * La etiqueta es el nombre del archivo y las líneas: igual en los dos idiomas,
 * porque es una referencia de código, no prosa.
 */
function code(repo: RepoKey, path: string, lines?: string): ExternalLink {
  const file = path.split('/').pop() ?? path
  const label = lines ? `${file} (${lines.replace(/-/g, ' a ')})` : file
  const labelEn = lines ? `${file} (${lines.replace(/-/g, ' to ')})` : file
  return {
    label: { es: label, en: labelEn },
    href: `${REPO[repo]}/blob/${COMMIT[repo]}/${encodeURI(path)}${lineAnchor(path, lines)}`,
  }
}

/**
 * Ancla de línea. En un Markdown, GitHub muestra el documento renderizado y
 * el `#L12` no apunta a nada: con `?plain=1` muestra el texto con números de
 * línea y el ancla funciona.
 */
function lineAnchor(path: string, lines?: string): string {
  if (!lines) return ''
  return path.endsWith('.md') ? `?plain=1#${lines}` : `#${lines}`
}

/** Enlace a una carpeta del repositorio en su commit fijo. */
function tree(repo: RepoKey, path: string, label: Localized): ExternalLink {
  return { label, href: `${REPO[repo]}/tree/${COMMIT[repo]}/${encodeURI(path)}` }
}

/** Enlace a un documento del repo con etiqueta propia (no un nombre de archivo). */
function doc(repo: RepoKey, path: string, label: Localized, anchor?: string): ExternalLink {
  const suffix = !anchor ? '' : /^L\d/.test(anchor) ? lineAnchor(path, anchor) : `#${anchor}`
  return { label, href: `${REPO[repo]}/blob/${COMMIT[repo]}/${encodeURI(path)}${suffix}` }
}

export type CaseStatus = 'produccion' | 'demo' | 'repositorio' | 'preproduccion'

/** Una amenaza del caso. `stride` solo si el threat model del repo la declara. */
export interface CaseThreat {
  /** Identificador en el threat model del repo (T-001, T2...), si lo tiene. */
  ref?: string
  text: Localized
  /** Categoría STRIDE tal como la escribe el threat model del repo. */
  stride?: string
}

/** Un control elegido, por qué, y dónde vive en el código. */
export interface CaseControl {
  title: Localized
  why: Localized
  evidence: readonly ExternalLink[]
}

/** Grupo de controles. KOA usa dos con título; los demás, uno sin título. */
export interface CaseControlGroup {
  heading?: Localized
  controls: readonly CaseControl[]
}

/** Una capa del diagrama de arquitectura del caso (de fuera hacia dentro). */
export interface CaseLayer {
  label: Localized
  detail: Localized
}

/** Una verificación: qué se comprobó y con qué evidencia. */
export interface CaseCheck {
  text: Localized
  evidence: readonly ExternalLink[]
}

/**
 * Categorías de un proyecto (portafolio v2). Un proyecto puede tener varias;
 * los filtros de la sección Proyectos se basan en ellas.
 */
export const PROJECT_CATEGORIES = ['seguridad', 'desarrollo', 'pruebas'] as const
export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number]

/**
 * STAR: Situación, Tarea, Acción y Resultado, más la lección aprendida.
 *
 * Reglas: solo hechos que ya están verificados en el caso (cifras con fuente,
 * autoría medida en Git). Sobre el equipo, solo lo medible: tamaño y commits,
 * nunca cómo se repartió el trabajo si no consta. La lección sale del
 * `lessons.md` del repositorio y su fuente va en un comentario junto al caso.
 * En casos de sistemas en producción, nada explotable.
 */
export interface CaseStar {
  /** Contexto, problema u oportunidad, y por qué importaba. */
  situation: Localized
  /** Objetivo concreto y mi responsabilidad en el equipo. */
  task: Localized
  /** Pasos y decisiones clave, en primera persona. */
  action: LocalizedList
  /** Impacto con cifras que tengan fuente. */
  result: Localized
  /** Lección aprendida, del `lessons.md` del repositorio. */
  lesson: Localized
}

export interface ProjectCase {
  slug: CaseSlug
  /** Una o varias categorías. */
  categories: readonly ProjectCategory[]
  /** Aparece en "Destacados" (máximo 3, lo mide un test). */
  featured?: boolean
  kicker: Localized
  /** Una frase para la tarjeta de la home. */
  summary: Localized
  /** Meta description de la página del caso: ≤155 caracteres (RF-112). */
  seoDescription: Localized
  /**
   * El caso en formato STAR (decisión del dueño, 2026-12-03). La tarjeta de la
   * home muestra solo el Resultado; la página del caso abre con las cuatro
   * letras y la lección.
   */
  star: CaseStar
  stack: readonly string[]
  status: CaseStatus
  dataFlow: Localized
  assets: LocalizedList
  /**
   * Título del bloque de amenazas cuando no sale de un threat model (ElevaForge:
   * hallazgos de la revisión de seguridad de su SRS). Sin él, "Amenazas
   * principales".
   */
  threatsHeading?: Localized
  /** Documento del repo del que salen las amenazas (repos públicos). */
  threatModel?: ExternalLink
  /** Fuente de las amenazas cuando no se puede enlazar (repo privado). */
  threatNote?: Localized
  threats: readonly CaseThreat[]
  controlGroups: readonly CaseControlGroup[]
  verification: readonly CaseCheck[]
  links: readonly ExternalLink[]
  /** Captura con datos ficticios o públicos. Sin ella, la ficha usa el diagrama. */
  screenshot?: ProjectImage
  /** Diagrama simple de capas, de fuera hacia dentro. */
  architecture?: readonly CaseLayer[]
  /**
   * Lo que quedó abierto, resumido y sin nada explotable: máximo 3 puntos (lo
   * mide un test). Regla del dueño (2026-11-21): un punto abierto de un sistema
   * real EN PRODUCCIÓN no se publica mientras no esté corregido; al corregirse
   * vuelve como "antes y después" dentro de los controles, con fecha.
   */
  openItems?: LocalizedList
  /** Qué hizo Luis, con la autoría medida en Git. Obligatorio. */
  role: Localized
  /**
   * Repositorio privado (sistemas de un cliente): no se enlaza el código y los
   * controles se describen sin rutas internas ni versiones expuestas.
   */
  privateRepo?: boolean
}

/**
 * Texto de la tarjeta según el filtro activo: cada vista habla SOLO de su
 * categoría. Hay una vista por cada categoría del proyecto (lo mide un test).
 * Mismos hechos ya verificados en cada caso.
 */
export interface CategoryView {
  text: Localized
  points: readonly Localized[]
}

export const categoryViews: Record<CaseSlug, Partial<Record<ProjectCategory, CategoryView>>> = {
  'seg': {
    seguridad: {
      text: { es: 'El WAF es la única puerta publicada, el ingreso exige contraseña y TOTP, y una auditoría propia de 39 hallazgos se contrastó con ASVS nivel 2. Quedan 17 abiertos, ninguno crítico ni alto.', en: 'The WAF is the only published door, sign-in requires a password and TOTP, and a 39-finding self-audit was checked against ASVS level 2. 17 remain open, none critical or high.' },
      points: [
        { es: 'WAF ModSecurity con OWASP CRS 4 y redes internas', en: 'ModSecurity WAF with OWASP CRS 4 and internal networks' },
        { es: 'Contraseña y TOTP mediados por el servidor', en: 'Password and TOTP mediated by the server' },
        { es: 'CI con gitleaks, pip-audit y bandit', en: 'CI with gitleaks, pip-audit and bandit' },
      ],
    },
    desarrollo: {
      text: { es: 'Cada ingreso, cambio o retiro de personal genera sus tickets en GLPI 11, con arquitectura hexagonal en Django y una bandeja de salida que no pierde ni duplica envíos.', en: 'Every hire, change or departure creates its tickets in GLPI 11, with a hexagonal architecture in Django and an outbox that neither loses nor duplicates deliveries.' },
      points: [
        { es: 'Reglas de negocio separadas del framework', en: 'Business rules kept apart from the framework' },
        { es: 'Outbox con reintentos e idempotencia', en: 'Outbox with retries and idempotency' },
        { es: '206 de 209 commits propios', en: '206 of 209 commits are mine' },
      ],
    },
    pruebas: {
      text: { es: '2.574 pruebas unitarias y un puntaje de mutación del 97,8 % en el dominio. El dashboard responde en 786 ms (p95) con 20 usuarios simultáneos.', en: '2,574 unit tests and a 97.8% mutation score on the domain. The dashboard answers in 786 ms (p95) with 20 concurrent users.' },
      points: [
        { es: 'Cobertura de ramas: 97,7 % en dominio y 94,8 % en aplicación', en: 'Branch coverage: 97.7% domain and 94.8% application' },
        { es: 'ZAP y sqlmap contra el sistema en ejecución', en: 'ZAP and sqlmap against the running system' },
        { es: 'Pruebas de contrato contra un GLPI 11 real', en: 'Contract tests against a real GLPI 11' },
      ],
    },
  },
  'sitio-ips-san-jose': {
    seguridad: {
      text: { es: 'Las PQRS se tratan como datos de salud: panel con sesión obligatoria, radicado no predecible, logs sin el contenido y una auditoría propia antes de la entrega.', en: 'PQRS are handled as health data: session-gated panel, non-predictable filing numbers, logs without content and a self-audit before delivery.' },
      points: [
        { es: 'Sesión obligatoria en el panel y su API', en: 'Mandatory session on the panel and its API' },
        { es: 'Límites de solicitudes y campo trampa', en: 'Rate limits and a honeypot field' },
        { es: 'CSP sin unsafe-inline y validación de origen', en: 'CSP without unsafe-inline and origin checks' },
      ],
    },
    desarrollo: {
      text: { es: 'Sitio institucional, panel de administración, PQRS y documentos regulatorios en producción sobre Cloudflare, en reemplazo del WordPress de un proveedor externo.', en: 'Institutional website, admin panel, PQRS and regulatory documents in production on Cloudflare, replacing a vendor-run WordPress.' },
      points: [
        { es: 'Astro en modo servidor sobre Cloudflare Workers', en: 'Server-mode Astro on Cloudflare Workers' },
        { es: 'D1 para datos, R2 para archivos y KV para sesiones', en: 'D1 for data, R2 for files and KV for sessions' },
        { es: '37 de 47 commits, en equipo de 2', en: '37 of 47 commits, in a team of 2' },
      ],
    },
  },
  'carelink': {
    seguridad: {
      text: { es: 'Los registros firmados no se pueden editar ni desde la base de datos, cada institución tiene su propia clave y la segunda auditoría encontró un hallazgo alto, ya corregido.', en: 'Signed records cannot be edited even from the database, each institution has its own key, and the second audit found one high finding, now fixed.' },
      points: [
        { es: 'AES-256-GCM con clave derivada por institución', en: 'AES-256-GCM with a per-institution derived key' },
        { es: 'Permisos revalidados en cada petición', en: 'Permissions rechecked on every request' },
        { es: 'Bitácora de auditoría de solo escritura', en: 'Append-only audit log' },
      ],
    },
    desarrollo: {
      text: { es: 'Historia clínica, triage y coordinación entre especialistas para varias instituciones, con API en Spring Boot, SPA en React y PostgreSQL con un schema por institución.', en: 'Clinical records, triage and specialist coordination for several institutions, with a Spring Boot API, a React SPA and PostgreSQL with one schema per institution.' },
      points: [
        { es: 'Casos de uso que validan institución y servicio', en: 'Use cases that validate institution and service' },
        { es: 'Trigger de PostgreSQL para encuentros firmados', en: 'PostgreSQL trigger for signed encounters' },
        { es: 'Proyecto en solitario: 46 de 46 commits', en: 'Solo project: 46 of 46 commits' },
      ],
    },
  },
  'elevaforge': {
    desarrollo: {
      text: { es: 'Sitio de un estudio de software en producción que el equipo edita desde su propio panel multi-cuenta, migrado de Angular a Next.js 14.', en: 'A software studio website in production that the team edits from its own multi-account panel, migrated from Angular to Next.js 14.' },
      points: [
        { es: 'Migración de Angular a Next.js 14', en: 'Migration from Angular to Next.js 14' },
        { es: 'Panel de administración multi-cuenta sobre Supabase', en: 'Multi-account admin panel on Supabase' },
        { es: '99 de 114 commits, en equipo de 3', en: '99 of 114 commits, in a team of 3' },
      ],
    },
  },
  'radiografias-ips-san-jose': {
    desarrollo: {
      text: { es: 'Herramienta en Python que toma cada hora hábil las radiografías que llegan por correo y las deja en PDF, listas para facturar. La puesta en producción depende de un pendiente de la institución.', en: 'A Python tool that every business hour takes the X-rays arriving by email and turns them into PDFs ready for billing. Going to production depends on a pending item at the institution.' },
      points: [
        { es: 'Gmail API con OAuth de solo lectura', en: 'Gmail API with read-only OAuth' },
        { es: 'Conversión a PDF sin recodificar la imagen', en: 'PDF conversion without re-encoding the image' },
        { es: 'Proyecto en solitario: 80 de 80 commits', en: 'Solo project: 80 of 80 commits' },
      ],
    },
    pruebas: {
      text: { es: 'La fidelidad se comprueba comparando el SHA-256 de la imagen extraída del PDF con el original, y la CI exige cobertura de ramas mínima antes de aceptar un cambio.', en: 'Fidelity is checked by comparing the SHA-256 of the image extracted from the PDF with the original, and CI requires minimum branch coverage before accepting a change.' },
      points: [
        { es: 'Cobertura de ramas: 85 % global', en: 'Branch coverage: 85% overall' },
        { es: '100 % en saneamiento y autenticidad', en: '100% on sanitization and authenticity' },
        { es: 'Entorno de desarrollo sin radiografías reales', en: 'Development environment without real X-rays' },
      ],
    },
  },
  'tributary': {
    seguridad: {
      text: { es: 'La inmutabilidad fiscal la impone PostgreSQL, el XML se procesa con un único parser endurecido y los datos personales se pueden borrar destruyendo su clave.', en: 'PostgreSQL enforces fiscal immutability, XML goes through a single hardened parser and personal data can be erased by destroying its key.' },
      points: [
        { es: 'Triggers de inmutabilidad y permisos revocados', en: 'Immutability triggers and revoked permissions' },
        { es: 'JWT fijado a RS256 y parsers XML endurecidos', en: 'JWT pinned to RS256 and hardened XML parsers' },
        { es: 'Crypto-shredding para el borrado RGPD', en: 'Crypto-shredding for GDPR erasure' },
      ],
    },
    desarrollo: {
      text: { es: 'Una misma venta se emite en los regímenes de Colombia, España y Alemania mediante adaptadores por país, y todo se levanta con Docker Compose en menos de 3 minutos.', en: 'One sale is issued under the Colombian, Spanish and German regimes through per-country adapters, and everything starts with Docker Compose in under 3 minutes.' },
      points: [
        { es: 'Java 21, Spring Boot y React 19', en: 'Java 21, Spring Boot and React 19' },
        { es: 'Idempotencia y reconciliación antes de reintentar', en: 'Idempotency and reconciliation before retrying' },
        { es: 'Proyecto en solitario: 80 de 80 commits', en: 'Solo project: 80 of 80 commits' },
      ],
    },
    pruebas: {
      text: { es: 'Cada uno de los 13 controles de seguridad tiene una prueba con criterio binario de aprobado o fallado, y la CI ejecuta 4 gates independientes.', en: 'Each of the 13 security controls has a test with a binary pass or fail criterion, and CI runs 4 independent gates.' },
      points: [
        { es: 'Tests de tokens manipulados y de la cadena de hashes', en: 'Tests for tampered tokens and the hash chain' },
        { es: 'Aislamiento del dominio verificado con ArchUnit', en: 'Domain isolation verified with ArchUnit' },
        { es: 'Gates: pruebas, Semgrep, Trivy y gitleaks', en: 'Gates: tests, Semgrep, Trivy and gitleaks' },
      ],
    },
  },
  'koa': {
    desarrollo: {
      text: { es: 'Landing bilingüe de lista de espera y tienda de demostración, en dos repositorios: el precio siempre sale del servidor y el checkout es simulado.', en: 'A bilingual waitlist landing page and demo store in two repositories: prices always come from the server and checkout is simulated.' },
      points: [
        { es: 'Astro, React y Neon Postgres', en: 'Astro, React and Neon Postgres' },
        { es: 'Confirmación por correo con Resend', en: 'Email confirmation with Resend' },
        { es: 'Proyecto en solitario en dos repositorios', en: 'Solo project across two repositories' },
      ],
    },
  },
}

export const casesSection = {
  heading: { es: 'Proyectos', en: 'Projects' } satisfies Localized,
  /**
   * La intro NO lleva el número escrito: el componente antepone el conteo con
   * `projectCases.length` (se desactualizó una vez: decía "Cuatro sistemas"
   * cuando ya había siete).
   */
  intro: {
    es: 'Software que diseñé, construí y llevé a producción, y cómo lo protegí y lo verifiqué.',
    en: 'Software I designed, built and took to production, and how I secured and verified it.',
  } satisfies Localized,
  count: {
    es: (n: number) => `${n} proyectos.`,
    en: (n: number) => `${n} projects.`,
  },
  filters: {
    label: { es: 'Filtrar proyectos', en: 'Filter projects' } satisfies Localized,
    destacados: { es: 'Destacados', en: 'Featured' } satisfies Localized,
    seguridad: { es: 'Seguridad', en: 'Security' } satisfies Localized,
    desarrollo: { es: 'Desarrollo', en: 'Development' } satisfies Localized,
    pruebas: { es: 'Pruebas', en: 'Testing' } satisfies Localized,
    /** Anuncio para lectores de pantalla; `{n}` es el número de proyectos. */
    announce: { es: 'Mostrando {n} proyectos', en: 'Showing {n} projects' } satisfies Localized,
  },
  categoryLabels: {
    seguridad: { es: 'Seguridad', en: 'Security' },
    desarrollo: { es: 'Desarrollo', en: 'Development' },
    pruebas: { es: 'Pruebas', en: 'Testing' },
  } satisfies Record<ProjectCategory, Localized>,
  labels: {
    starHeading: { es: 'El caso, paso a paso', en: 'The case, step by step' } satisfies Localized,
    situation: { es: 'Situación', en: 'Situation' } satisfies Localized,
    task: { es: 'Tarea', en: 'Task' } satisfies Localized,
    action: { es: 'Acción', en: 'Action' } satisfies Localized,
    result: { es: 'Resultado', en: 'Result' } satisfies Localized,
    lesson: { es: 'Lección aprendida', en: 'Lesson learned' } satisfies Localized,
    stack: { es: 'Stack', en: 'Stack' } satisfies Localized,
    status: { es: 'Estado', en: 'Status' } satisfies Localized,
    statuses: {
      produccion: { es: 'En producción', en: 'In production' },
      demo: { es: 'Demo en vivo', en: 'Live demo' },
      repositorio: { es: 'Repositorio', en: 'Repository' },
      preproduccion: { es: 'Pendiente de puesta en producción', en: 'Awaiting go-live' },
    } satisfies Record<CaseStatus, Localized>,
    dataFlow: { es: 'Flujo de datos', en: 'Data flow' } satisfies Localized,
    assets: { es: 'Activos sensibles', en: 'Sensitive assets' } satisfies Localized,
    threats: { es: 'Amenazas principales', en: 'Main threats' } satisfies Localized,
    threatModelSource: { es: 'Fuente', en: 'Source' } satisfies Localized,
    controls: { es: 'Controles elegidos y por qué', en: 'Chosen controls and why' } satisfies Localized,
    evidence: { es: 'Código', en: 'Code' } satisfies Localized,
    verification: { es: 'Cómo se verificó', en: 'How it was verified' } satisfies Localized,
    links: { es: 'Enlaces', en: 'Links' } satisfies Localized,
    architecture: { es: 'Arquitectura', en: 'Architecture' } satisfies Localized,
    architectureNote: {
      es: 'De fuera hacia dentro: cada capa solo habla con la siguiente.',
      en: 'From the outside in: each layer only talks to the next one.',
    } satisfies Localized,
    openItems: { es: 'Qué quedó abierto', en: 'What remains open' } satisfies Localized,
    privateRepo: {
      es: 'Repositorio privado de la institución: el código no se enlaza y los controles se describen sin detalles internos.',
      en: 'Private repository owned by the institution: the code is not linked and controls are described without internal details.',
    } satisfies Localized,
    readCase: { es: 'Ver el caso completo', en: 'Read the full case' } satisfies Localized,
    categories: { es: 'Categorías', en: 'Categories' } satisfies Localized,
    moreControls: {
      es: (n: number) => `Ver ${n} controles más`,
      en: (n: number) => `Show ${n} more controls`,
    },
    backToCases: { es: 'Volver a los proyectos', en: 'Back to the projects' } satisfies Localized,
    newTab: {
      es: ' (se abre en una pestaña nueva)',
      en: ' (opens in a new tab)',
    } satisfies Localized,
  },
} as const

/**
 * Compatibilidad: componentes que solo necesitan el aviso de "pestaña nueva".
 * Es el mismo texto que `casesSection.labels.newTab`.
 */
export const projectsSection = { labels: { newTab: casesSection.labels.newTab } } as const

/**
 * Los proyectos, en el orden de la página (portafolio v2, 2026-11-21): primero
 * los destacados (SEG, sitio IPS, CareLink) y luego por estado: producción,
 * preproducción, repositorio y demo. Cada filtro conserva este orden.
 *
 * Reglas de este bloque:
 *  - Cada control enlaza a un archivo o línea de su repositorio, en un commit
 *    fijo, o lleva su `[PENDIENTE: TODO-LUIS, ...]`.
 *  - La categoría STRIDE de una amenaza solo aparece si el threat model del
 *    repositorio la declara para esa amenaza. No se reconstruye desde el código,
 *    y su ausencia NO se marca como pendiente: va a tasks/todo.md.
 *  - `[PENDIENTE]` solo para un dato que impide publicar algo verdadero. Las
 *    mejoras opcionales van a tasks/todo.md, no al sitio (dueño, 2026-11-14).
 *  - Nada de absolutos de seguridad.
 */
export const projectCases: readonly ProjectCase[] = [
  {
    /*
     * Fuente: repo público grupogpsi12/SEG, commit 63bef20 (revisado el
     * 2026-11-19). Autoría: 206 de 209 commits son de Luis (174 con su nombre y
     * 32 con el alias "equipo", con su correo), medido con
     * `git shortlog -sne --all`. Autores en el SRS: Jhinnet Bravo, Carlos Ruiz,
     * Luis Cerón, Jhon Leal y Cristian Caro. Empresa y datos ficticios.
     * Cifras: auditoria/metricas.json (medidas sobre el commit 5fa3f32) y
     * docs/evidencia/rendimiento-2026-10-24.md.
     */
    slug: 'seg',
    categories: ['seguridad', 'pruebas', 'desarrollo'],
    featured: true,
    kicker: {
      es: 'Sistema JML de ingreso, cambios y retiro de personal. Proyecto de la especialización',
      en: 'JML system for joiners, movers and leavers. Postgraduate project',
    },
    summary: {
      es: 'Conecta RRHH con TI: cada ingreso, cambio o retiro genera tickets en GLPI 11. Arquitectura hexagonal detrás de un WAF, 2.574 pruebas unitarias y una auditoría propia de 39 hallazgos mapeada a ASVS nivel 2.',
      en: 'Connects HR with IT: every joiner, mover or leaver creates tickets in GLPI 11. Hexagonal architecture behind a WAF, 2,574 unit tests and a self-audit of 39 findings mapped to ASVS level 2.',
    },
    seoDescription: {
      es: 'SEG: sistema JML en Django con arquitectura hexagonal tras un WAF ModSecurity, 2.574 pruebas, mutación 97,8 % y auditoría ASVS nivel 2.',
      en: 'SEG: Django JML system with hexagonal architecture behind a ModSecurity WAF, 2,574 tests, 97.8% mutation score and an ASVS level 2 audit.',
    },
    // STAR (2026-12-03). Mismos hechos ya verificados del caso; la lección
    // sale de tasks/lessons.md del repo (auditoría funcional, 04/11/2026: "Una función nueva se mide con la carga").
    star: {
      situation: {
        es: 'Cuando Recursos Humanos registra un ingreso, un cambio de cargo o un retiro, TI tiene que crear, ajustar o quitar accesos. Si una de esas tareas se pierde o se duplica, alguien puede quedarse sin acceso o, peor, conservarlo después de irse; y si el sistema de tickets está caído, todo se frena. El proyecto usa una empresa ficticia (Andina Servicios S.A.S.) y datos ficticios.',
        en: 'When HR records a joiner, a role change or a leaver, IT has to create, adjust or remove access. If one of those tasks is lost or duplicated, someone can be left without access or, worse, keep it after leaving; and if the ticketing system is down, everything stops. The project uses a fictitious company (Andina Servicios S.A.S.) and fictitious data.',
      },
      task: {
        es: 'Proyecto de la especialización, con un equipo académico de 5 personas. Lideré el diseño y la construcción. El objetivo: que cada novedad de personal generara sus tickets en GLPI sin pérdidas ni duplicados, y demostrar con evidencia que el sistema era seguro.',
        en: 'Postgraduate project with an academic team of 5. I led the design and the build. The goal: every staff change had to create its GLPI tickets with nothing lost or duplicated, and the system had to be proven secure with evidence.',
      },
      action: {
        es: [
          'Separé las reglas del negocio del framework con arquitectura hexagonal, y tres contratos de import-linter en la CI impiden que se mezclen.',
          'Puse un WAF (ModSecurity con OWASP CRS 4) como único servicio con puertos publicados; la aplicación, la base y GLPI viven en redes internas.',
          'El inicio de sesión exige contraseña y un segundo factor (TOTP), y lo verifica el servidor: el navegador nunca habla con el proveedor de identidad.',
          'Los tickets salen por una bandeja de salida (outbox) con reintentos e idempotencia: si GLPI cae, nada se pierde ni se duplica.',
          'Probé la matriz de autorización celda por celda y audité el sistema requisito por requisito contra ASVS 4 nivel 2.',
          'Escribí 206 de los 209 commits del repositorio.',
        ],
        en: [
          'Kept the business rules apart from the framework with a hexagonal architecture, and three import-linter contracts in CI stop them from mixing.',
          'Put a WAF (ModSecurity with OWASP CRS 4) as the only service with published ports; the app, the database and GLPI live on internal networks.',
          'Sign-in requires a password and a second factor (TOTP), checked by the server: the browser never talks to the identity provider.',
          'Tickets leave through an outbox with retries and idempotency: if GLPI goes down, nothing is lost or duplicated.',
          'Tested the authorization matrix cell by cell and audited the system requirement by requirement against ASVS 4 level 2.',
          'Wrote 206 of the 209 commits in the repository.',
        ],
      },
      result: {
        es: 'Cada ingreso, cambio o retiro genera sus tickets en GLPI. El sistema tiene 2.574 pruebas unitarias, un puntaje de mutación del 97,8 % en el dominio, y el dashboard responde en 786 ms (p95) con 20 usuarios simultáneos, por debajo del umbral de 2.000 ms. La auditoría propia encontró 39 hallazgos; quedan 17 abiertos, ninguno crítico ni alto.',
        en: 'Every joiner, change or leaver creates its GLPI tickets. The system has 2,574 unit tests, a 97.8% mutation score in the domain, and the dashboard answers in 786 ms (p95) with 20 concurrent users, under the 2,000 ms threshold. The self-audit found 39 issues; 17 remain open, none critical or high.',
      },
      lesson: {
        es: 'Que las pruebas pasen no significa que el requisito se cumpla: una función nueva pasó toda la suite y aun así superó el tiempo de respuesta exigido, y solo la prueba de carga lo mostró. La regla que quedó: cada función nueva se mide también con carga.',
        en: 'Passing tests do not mean the requirement is met: a new feature passed the whole suite and still exceeded the required response time, and only the load test showed it. The rule that stuck: every new feature is also measured under load.',
      },
    },
    stack: ['Python 3.12', 'Django 5.2 LTS', 'PostgreSQL 17', 'Docker Compose', 'BunkerWeb (ModSecurity, OWASP CRS 4)', 'Supabase Auth', 'GLPI 11'],
    status: 'repositorio',
    dataFlow: {
      es: 'Navegador → WAF (nginx + ModSecurity + OWASP CRS 4) como único servicio con puertos publicados → Django: adaptadores (vistas, ORM, cliente de GLPI) → casos de uso → dominio. El inicio de sesión con contraseña y TOTP lo media el servidor contra Supabase Auth. Los tickets salen por una bandeja de salida (outbox) que un worker envía a la API REST de GLPI 11, y el mismo worker sincroniza su estado.',
      en: 'Browser → WAF (nginx + ModSecurity + OWASP CRS 4) as the only service with published ports → Django: adapters (views, ORM, GLPI client) → use cases → domain. Password and TOTP sign-in is mediated by the server against Supabase Auth. Tickets leave through an outbox that a worker sends to the GLPI 11 REST API, and the same worker syncs their status.',
    },
    assets: {
      es: [
        'Datos personales de colaboradores (ficticios) y motivos de retiro',
        'Soportes de vinculación (PDF)',
        'Tokens de la API de GLPI y secretos de Django y de la base',
        'Bitácora de auditoría con cadena de hashes',
      ],
      en: [
        'Employee personal data (fictitious) and leaving reasons',
        'Onboarding documents (PDF)',
        'GLPI API tokens and Django and database secrets',
        'Hash-chained audit log',
      ],
    },
    architecture: [
      {
        label: { es: 'Borde', en: 'Edge' },
        detail: {
          es: 'WAF: nginx + ModSecurity + OWASP CRS 4 como proxy inverso; exclusiones versionadas en archivos propios.',
          en: 'WAF: nginx + ModSecurity + OWASP CRS 4 as a reverse proxy; exclusions versioned in their own files.',
        },
      },
      {
        label: { es: 'Adaptadores', en: 'Adapters' },
        detail: {
          es: 'Django 5.2: vistas, ORM, cliente de la API de GLPI y worker con bandeja de salida.',
          en: 'Django 5.2: views, ORM, GLPI API client and an outbox worker.',
        },
      },
      {
        label: { es: 'Aplicación', en: 'Application' },
        detail: {
          es: 'Casos de uso. Contratos de import-linter en la CI impiden que importen Django, el ORM o clientes HTTP.',
          en: 'Use cases. import-linter contracts in CI forbid them from importing Django, the ORM or HTTP clients.',
        },
      },
      {
        label: { es: 'Dominio', en: 'Domain' },
        detail: {
          es: 'Reglas JML puras, solo con la biblioteca estándar.',
          en: 'Pure JML rules, standard library only.',
        },
      },
      {
        label: { es: 'Datos y servicios', en: 'Data and services' },
        detail: {
          es: 'PostgreSQL 17 en una red interna sin puertos publicados · Supabase Auth (contraseña + TOTP, vía servidor) · GLPI 11.',
          en: 'PostgreSQL 17 on an internal network with no published ports · Supabase Auth (password + TOTP, via the server) · GLPI 11.',
        },
      },
    ],
    threatModel: doc(
      'seg',
      'docs/SRS.md',
      { es: 'Análisis STRIDE, docs/SRS.md (L576)', en: 'STRIDE analysis, docs/SRS.md (L576)' },
      'L576'
    ),
    threats: [
      {
        ref: 'T1',
        stride: 'Suplantación (Spoofing)',
        text: {
          es: 'Robo de credenciales de RRHH para emitir retiros falsos.',
          en: 'Stolen HR credentials used to issue fake leaver requests.',
        },
      },
      {
        ref: 'T4',
        stride: 'Manipulación (Tampering)',
        text: {
          es: 'Inyección SQL o de cabeceras.',
          en: 'SQL or header injection.',
        },
      },
      {
        ref: 'T8',
        stride: 'Divulgación (Information Disclosure)',
        text: {
          es: 'Conexión directa a la base de datos desde fuera de los contenedores.',
          en: 'Direct connection to the database from outside the containers.',
        },
      },
      {
        ref: 'T11',
        stride: 'Denegación de servicio (DoS)',
        text: {
          es: 'GLPI caído bloquea una emergencia.',
          en: 'GLPI being down blocks an emergency.',
        },
      },
      {
        ref: 'T19',
        stride: 'Manipulación (Tampering)',
        text: {
          es: 'Saltarse el WAF accediendo directamente a la aplicación o a GLPI.',
          en: 'Bypassing the WAF by reaching the application or GLPI directly.',
        },
      },
    ],
    controlGroups: [
      {
        controls: [
          {
            title: {
              es: 'WAF como único punto de entrada',
              en: 'WAF as the single entry point',
            },
            why: {
              es: 'Solo el WAF publica puertos; la aplicación, la base y GLPI viven en redes internas de Docker. Las exclusiones del CRS son puntuales y versionadas, no un modo permisivo.',
              en: 'Only the WAF publishes ports; the application, the database and GLPI live on internal Docker networks. CRS exclusions are targeted and versioned, not a permissive mode.',
            },
            evidence: [
              code('seg', 'infra/compose.yaml', 'L55-L97'),
              code('seg', 'infra/bunkerweb/configs/README.md'),
            ],
          },
          {
            title: {
              es: 'Arquitectura hexagonal verificada en la CI',
              en: 'Hexagonal architecture enforced in CI',
            },
            why: {
              es: 'Tres contratos de import-linter: el dominio solo usa la biblioteca estándar y la aplicación solo importa el dominio. Una regla de negocio no puede acabar acoplada al framework sin romper el build.',
              en: 'Three import-linter contracts: the domain uses only the standard library and the application imports only the domain. A business rule cannot end up coupled to the framework without breaking the build.',
            },
            evidence: [code('seg', 'pyproject.toml', 'L90-L112')],
          },
          {
            title: {
              es: 'Contraseña y TOTP obligatorio, mediados por el servidor',
              en: 'Password and mandatory TOTP, mediated by the server',
            },
            why: {
              es: 'El navegador nunca habla con el proveedor de identidad: el servidor verifica la contraseña y el segundo factor, y la clave de servicio solo existe en un comando de administración.',
              en: 'The browser never talks to the identity provider: the server verifies the password and the second factor, and the service key only exists in an admin command.',
            },
            evidence: [code('seg', 'src/jml/adaptadores/entrada/web/ingreso.py', 'L94-L131')],
          },
          {
            title: {
              es: 'Secretos como Docker secrets',
              en: 'Secrets as Docker secrets',
            },
            why: {
              es: 'Cada servicio recibe solo los secretos que necesita, como archivos montados, fuera del repositorio y de las variables de entorno.',
              en: 'Each service receives only the secrets it needs, as mounted files, outside the repository and environment variables.',
            },
            evidence: [code('seg', 'infra/compose.yaml', 'L297-L307')],
          },
          {
            title: {
              es: 'Bandeja de salida con reintentos e idempotencia',
              en: 'Outbox with retries and idempotency',
            },
            why: {
              es: 'Una caída de GLPI no pierde ni duplica tickets: el worker reintenta desde la bandeja y, tras 10 intentos fallidos, la solicitud queda en error visible.',
              en: 'A GLPI outage neither loses nor duplicates tickets: the worker retries from the outbox and, after 10 failed attempts, the request moves to a visible error state.',
            },
            evidence: [
              code('seg', 'src/jml/adaptadores/entrada/worker/ciclo.py', 'L1-L58'),
              doc('seg', 'docs/SRS.md', { es: 'RF-18 (L428)', en: 'RF-18 (L428)' }, 'L428'),
            ],
          },
          {
            title: {
              es: 'Matriz de autorización probada celda por celda',
              en: 'Authorization matrix tested cell by cell',
            },
            why: {
              es: 'Cada combinación de rol y acción tiene su resultado esperado y una prueba que lo verifica; una denegación también deja rastro en la auditoría.',
              en: 'Every role and action combination has its expected outcome and a test that checks it; a denial also leaves an audit trail.',
            },
            evidence: [code('seg', 'auditoria/matriz-authz.csv')],
          },
        ],
      },
    ],
    verification: [
      {
        text: {
          es: '2.574 pruebas unitarias. Cobertura de ramas: 97,7 % en el dominio y 94,8 % en la aplicación. Puntaje de mutación: 97,8 % en el dominio y 92,7 % en la aplicación.',
          en: '2,574 unit tests. Branch coverage: 97.7% on the domain and 94.8% on the application. Mutation score: 97.8% on the domain and 92.7% on the application.',
        },
        evidence: [code('seg', 'auditoria/metricas.json')],
      },
      {
        text: {
          es: 'p95 del dashboard de 786 ms con 300 colaboradores y 20 usuarios concurrentes (umbral: 2.000 ms).',
          en: 'Dashboard p95 of 786 ms with 300 employees and 20 concurrent users (threshold: 2,000 ms).',
        },
        evidence: [code('seg', 'docs/evidencia/rendimiento-2026-10-24.md')],
      },
      {
        text: {
          es: 'Auditoría propia: 39 hallazgos priorizados con DREAD, cada corrección verificada "rojo a verde" con una prueba que falla sin el control, y una matriz ASVS 4 nivel 2 requisito por requisito.',
          en: 'Self-audit: 39 findings prioritized with DREAD, each fix verified "red to green" with a test that fails without the control, and an ASVS 4 level 2 matrix requirement by requirement.',
        },
        evidence: [
          code('seg', 'auditoria/score-global.md'),
          tree('seg', 'auditoria/hallazgos', { es: 'auditoria/hallazgos', en: 'auditoria/hallazgos' }),
          code('seg', 'auditoria/asvs-l2.csv'),
        ],
      },
      {
        text: {
          es: 'Pruebas dinámicas: ZAP baseline y activo autenticado sin hallazgos reales, sqlmap sin parámetros inyectables, y pruebas de MitM y captura de tráfico.',
          en: 'Dynamic testing: ZAP baseline and authenticated active scan with no real findings, sqlmap with no injectable parameters, and MitM and traffic capture tests.',
        },
        evidence: [
          code('seg', 'docs/estado.md', 'L39'),
          code('seg', 'docs/Desarrollo Seguro/2-Resultados-de-pruebas-de-vulnerabilidades.md'),
          code('seg', 'docs/Desarrollo Seguro/5-Pruebas-de-ataque-MitM-y-SQLi.md'),
        ],
      },
      {
        text: {
          es: 'CI: gitleaks sobre todo el historial, pip-audit, bandit, acciones fijadas por SHA y pruebas de contrato contra un GLPI 11 real.',
          en: 'CI: gitleaks across the full history, pip-audit, bandit, actions pinned by SHA and contract tests against a real GLPI 11.',
        },
        evidence: [code('seg', '.github/workflows/verificar.yml')],
      },
    ],
    openItems: {
      // Clasificación por estado de auditoria/score-global.md y el campo
      // "Estado" de cada hallazgo (auditoria/hallazgos/B-nn.md), 2026-11-21.
      es: [
        '17 de los 39 hallazgos siguen en pie, ninguno crítico ni alto: 3 aceptados (1 con exención escrita), 5 abiertos por decisión del equipo, 4 por endurecimiento pendiente y 5 de documentación, métricas o pruebas. Score global 1,2 de 100 sobre 147 controles ASVS verificados.',
        'La versión propia que cierre estos puntos está planeada después de los proyectos actuales.',
      ],
      en: [
        '17 of the 39 findings remain, none critical or high: 3 accepted (1 with a written exemption), 5 open by team decision, 4 pending hardening and 5 about documentation, metrics or tests. Global score 1.2 out of 100 over 147 verified ASVS controls.',
        'My own version that closes these points is planned after the current projects.',
      ],
    },
    role: {
      es: 'Lideré el diseño y la construcción: 206 de 209 commits del repositorio son míos. Equipo académico de 5 personas según el SRS (grupo D01).',
      en: 'Led the design and build: 206 of the 209 commits in the repository are mine. Academic team of 5 according to the SRS (group D01).',
    },
    links: [
      { label: { es: 'Repositorio', en: 'Repository' }, href: REPO.seg },
      doc('seg', 'docs/SRS.md', { es: 'SRS versionado', en: 'Versioned SRS' }),
      doc('seg', 'docs/decisiones.md', { es: '37 ADR', en: '37 ADRs' }),
      doc('seg', 'auditoria/informes/0-Informe-maestro.md', { es: 'Informe de auditoría', en: 'Audit report' }),
    ],
  },
  {
    /*
     * Fuente: repo PRIVADO del sitio de la IPS (no se enlaza), revisado el
     * 2026-11-19 en un clon de solo lectura. Autoría: 37 de 47 commits de Luis,
     * 10 de Jhonatan. Lo de Luis según `git log --author`: autenticación del
     * panel, PQRS, sedes, middleware, cabeceras, retención, aprovisionamiento y
     * CI. De Jhonatan: validación de adjuntos, respaldos cifrados y copia de
     * PQRS por correo. STRIDE: SRS-SanJose-IPS-Putumayo-v0.3.docx §7.2.
     * Regla 4 del dueño: sin rutas internas, versiones exactas ni hallazgos
     * abiertos (esos están en NOTAS-PRIVADAS.md, fuera de Git).
     */
    slug: 'sitio-ips-san-jose',
    categories: ['desarrollo', 'seguridad'],
    featured: true,
    kicker: {
      es: 'Sitio institucional y panel de administración de una IPS',
      en: 'Institutional website and admin panel for a healthcare provider',
    },
    summary: {
      es: 'Reemplaza el WordPress de un proveedor externo por un sitio propio con panel de administración, PQRS y documentos regulatorios, en producción sobre Cloudflare.',
      en: 'Replaces a vendor-run WordPress site with an in-house website with an admin panel, patient requests (PQRS) and regulatory documents, in production on Cloudflare.',
    },
    seoDescription: {
      es: 'Sitio de una IPS en producción: panel con sesión obligatoria, PQRS con radicado no secuencial, límites de solicitudes, CSP estricta y gates en CI.',
      en: 'Healthcare provider website in production: session-gated panel, PQRS with non-sequential IDs, rate limits, strict CSP and CI gates.',
    },
    // STAR (2026-12-03). Mismos hechos ya verificados del caso; la lección
    // sale de tasks/lessons.md del repo, L-001 ("No maneja información sensible" era una premisa, no un hecho).
    star: {
      situation: {
        es: 'Una IPS (institución prestadora de servicios de salud) necesitaba un sitio propio para publicar su información y recibir PQRS (peticiones, quejas, reclamos y sugerencias) sin depender de un proveedor externo. Una PQRS asocia a una persona con un servicio de salud, así que son datos sensibles bajo la Ley 1581 de 2012.',
        en: 'A healthcare provider needed its own website to publish information and receive PQRS (petitions, complaints, claims and suggestions) without depending on an outside vendor. A PQRS links a person to a health service, so it is sensitive data under Colombian Law 1581 of 2012.',
      },
      task: {
        es: 'En un equipo de 2, me encargué de la autenticación del panel, las PQRS de punta a punta, las sedes, las cabeceras de seguridad, la retención de datos y los controles de seguridad de la CI. El objetivo: que solo el personal autorizado operara el panel y que las PQRS se trataran como datos de salud.',
        en: 'In a team of 2, I owned the admin panel authentication, PQRS end to end, the locations, the security headers, data retention and the CI security gates. The goal: only authorized staff could operate the panel, and PQRS had to be handled as health data.',
      },
      action: {
        es: [
          'Puse un middleware que exige sesión válida en cualquier ruta del panel y de su API, y el rol solo lo puede fijar el servidor.',
          'Hice que el límite de ingreso contara intentos fallidos y no peticiones, y añadí límite por IP y un campo trampa en los formularios públicos.',
          'Diseñé las PQRS para no dejar rastro innecesario: radicado no predecible, páginas de error genéricas y logs sin el contenido de la solicitud.',
          'Configuré cabeceras estrictas (CSP sin unsafe-inline y HTTPS forzado) y validación de origen en todo lo que modifica datos.',
          'Monté los controles de la CI: una regla que rechaza SQL sin parametrizar, pruebas con cobertura, pnpm audit y gitleaks sobre todo el historial.',
          'Escribí 37 de los 47 commits. La validación de adjuntos, los respaldos cifrados y la copia de las PQRS por correo son del otro integrante.',
        ],
        en: [
          'Added a middleware that requires a valid session on every panel and panel API route, and only the server can set a role.',
          'Made the sign-in limit count failed attempts instead of requests, and added a per-IP limit and a honeypot field to the public forms.',
          'Designed PQRS to leave no unnecessary trace: a non-predictable filing number, generic error pages and logs without the request content.',
          'Set strict headers (CSP without unsafe-inline and forced HTTPS) and origin checks on everything that changes data.',
          'Built the CI gates: a rule that rejects non-parameterized SQL, tests with coverage, pnpm audit and gitleaks over the full history.',
          'Wrote 37 of the 47 commits. Attachment validation, encrypted backups and the PQRS email copy belong to the other team member.',
        ],
      },
      result: {
        es: 'El sitio y las PQRS están en producción para la institución, sin depender de un proveedor externo. Antes de la entrega hicimos una auditoría propia, con un checklist ejecutable contra el entorno desplegado, y corregimos sus hallazgos. Queda abierta la política de retención de las PQRS, que se está definiendo con la institución.',
        en: 'The website and PQRS are in production for the institution, with no outside vendor. Before delivery we ran our own audit, with an executable checklist against the deployed environment, and fixed its findings. The PQRS retention policy remains open and is being defined with the institution.',
      },
      lesson: {
        es: 'El proyecto arrancó con la premisa de que el sitio no manejaba información sensible. Dejó de ser cierta cuando las PQRS pasaron a un backend propio: en salud, asociar a una persona con un servicio ya es dato sensible. Eso obligó a reclasificar los datos y a definir once controles obligatorios antes de producción. La regla que quedó: la premisa de "sin datos sensibles" se revisa cada vez que cambian los datos que entran al sistema.',
        en: 'The project started from the premise that the site handled no sensitive information. That stopped being true when PQRS moved to our own backend: in healthcare, linking a person to a service is already sensitive data. It forced a reclassification of the data and eleven mandatory controls before production. The rule that stuck: a "no sensitive data" premise is reviewed every time the data entering the system changes.',
      },
    },
    stack: ['Astro', 'TypeScript', 'Cloudflare Workers', 'D1', 'R2', 'KV', 'Better Auth', 'Drizzle', 'Zod'],
    status: 'produccion',
    privateRepo: true,
    dataFlow: {
      es: 'Navegador → Cloudflare Workers (Astro en modo servidor; un middleware exige sesión en todo el panel y se valida el origen de cada mutación) → D1 para contenido y PQRS, R2 para documentos e imágenes, KV para sesiones y límites de solicitudes. Una tarea aparte exporta respaldos cifrados de la base. El sitio corre en Cloudflare; los datos se alojan fuera de Colombia, lo que bajo la Ley 1581 de 2012 implica una transferencia internacional de datos que la institución debe autorizar.',
      en: 'Browser → Cloudflare Workers (Astro in server mode; a middleware requires a session across the whole panel and every mutation has its origin validated) → D1 for content and PQRS, R2 for documents and images, KV for sessions and rate limits. A separate job exports encrypted database backups. The site runs on Cloudflare; data is hosted outside Colombia, which under Colombian Law 1581 of 2012 is an international data transfer the institution must authorize.',
    },
    assets: {
      es: [
        'Datos personales de quienes envían PQRS',
        'Cuenta del panel de administración',
        'Documentos regulatorios publicados',
        'Respaldos de la base de datos',
      ],
      en: [
        'Personal data of people who submit PQRS',
        'Admin panel account',
        'Published regulatory documents',
        'Database backups',
      ],
    },
    architecture: [
      {
        label: { es: 'Borde', en: 'Edge' },
        detail: {
          es: 'Cloudflare: HTTPS forzado, cabeceras de seguridad y CSP sin unsafe-inline.',
          en: 'Cloudflare: forced HTTPS, security headers and a CSP without unsafe-inline.',
        },
      },
      {
        label: { es: 'Aplicación', en: 'Application' },
        detail: {
          es: 'Astro en Workers: sitio público y panel en un solo artefacto; sesión obligatoria en el panel y validación de entradas con Zod.',
          en: 'Astro on Workers: public site and panel in a single artifact; mandatory session on the panel and input validation with Zod.',
        },
      },
      {
        label: { es: 'Datos', en: 'Data' },
        detail: {
          es: 'D1 (contenido, PQRS, auditoría), R2 (documentos e imágenes), KV (sesiones y límites).',
          en: 'D1 (content, PQRS, audit), R2 (documents and images), KV (sessions and limits).',
        },
      },
      {
        label: { es: 'Respaldo', en: 'Backup' },
        detail: {
          es: 'Exportación cifrada con AES-256-GCM y rotación de copias.',
          en: 'Export encrypted with AES-256-GCM and copy rotation.',
        },
      },
    ],
    threatNote: {
      es: 'Modelo de amenazas STRIDE del SRS del proyecto (repositorio privado).',
      en: 'STRIDE threat model in the project SRS (private repository).',
    },
    threats: [
      {
        ref: 'T-03',
        stride: 'Tampering / Information Disclosure',
        text: {
          es: 'Inyección SQL a través de los datos de IP y User-Agent que guarda el control de abuso.',
          en: 'SQL injection through the IP and User-Agent data stored by the abuse control.',
        },
      },
      {
        ref: 'T-05',
        stride: 'Information Disclosure',
        text: {
          es: 'Exposición de PQRS por enumeración de identificadores, logs o mensajes de error detallados.',
          en: 'PQRS exposure through ID enumeration, logs or detailed error messages.',
        },
      },
      {
        ref: 'T-07',
        stride: 'Denial of Service',
        text: {
          es: 'Envío masivo automatizado a los formularios de PQRS o de encuesta.',
          en: 'Automated mass submission to the PQRS or survey forms.',
        },
      },
      {
        ref: 'T-09',
        stride: 'Tampering',
        text: {
          es: 'Carga de un archivo malicioso desde el panel.',
          en: 'Upload of a malicious file from the panel.',
        },
      },
      {
        ref: 'T-10',
        stride: 'Spoofing',
        text: {
          es: 'Suplantación de las cabeceras Host o X-Forwarded-For para envenenar enlaces o falsear el control de abuso.',
          en: 'Spoofed Host or X-Forwarded-For headers to poison links or defeat the abuse control.',
        },
      },
    ],
    controlGroups: [
      {
        controls: [
          {
            title: { es: 'Sesión obligatoria en todo el panel', en: 'Mandatory session across the panel' },
            why: {
              es: 'Un middleware responde sin sesión válida a cualquier ruta del panel o de su API, salvo el ingreso. El rol no se puede fijar desde una solicitud: solo desde el servidor.',
              en: 'A middleware rejects any panel or panel API route without a valid session, except sign-in. The role cannot be set from a request: only from the server.',
            },
            evidence: [],
          },
          {
            title: { es: 'Límites que cuentan lo que importa', en: 'Limits that count what matters' },
            why: {
              es: 'El límite de ingreso cuenta intentos fallidos, no peticiones; los formularios públicos tienen límite por IP y campo trampa.',
              en: 'The sign-in limit counts failed attempts, not requests; public forms have a per-IP limit and a honeypot field.',
            },
            evidence: [],
          },
          {
            title: { es: 'PQRS sin rastro innecesario', en: 'PQRS with no unnecessary trail' },
            why: {
              es: 'Radicado no secuencial ni predecible, páginas de error genéricas y logs sin contenido de las PQRS.',
              en: 'Non-sequential, unpredictable request IDs, generic error pages and logs without PQRS content.',
            },
            evidence: [],
          },
          {
            title: { es: 'Cabeceras, origen y dominio permitidos', en: 'Headers, origin and allowed hosts' },
            why: {
              es: 'CSP sin unsafe-inline, nosniff y HTTPS forzado; validación de origen en las mutaciones y lista de dominios permitidos para la cabecera Host.',
              en: 'CSP without unsafe-inline, nosniff and forced HTTPS; origin validation on mutations and an allowlist for the Host header.',
            },
            evidence: [],
          },
          {
            title: { es: 'Archivos validados por su contenido', en: 'Files validated by their content' },
            why: {
              es: 'El tipo se decide por la firma de bytes, no por la extensión, con límite de tamaño por clase de archivo.',
              en: 'The type is decided by the byte signature, not the extension, with a size limit per file class.',
            },
            evidence: [],
          },
          {
            title: { es: 'Respaldos cifrados', en: 'Encrypted backups' },
            why: {
              es: 'La base se exporta cifrada con AES-256-GCM, con rotación de copias.',
              en: 'The database is exported encrypted with AES-256-GCM, with copy rotation.',
            },
            evidence: [],
          },
        ],
      },
    ],
    verification: [
      {
        text: {
          es: 'CI en cada cambio: lint, una regla estática que rechaza SQL sin parametrizar, pruebas con cobertura, build, una matriz de humo y pnpm audit; gitleaks sobre todo el historial.',
          en: 'CI on every change: lint, a static rule that rejects non-parameterized SQL, tests with coverage, build, a smoke matrix and pnpm audit; gitleaks across the full history.',
        },
        evidence: [],
      },
      {
        text: {
          es: 'Auditoría propia con checklist ejecutable y verificación contra el entorno desplegado, y corrección de sus hallazgos antes de la entrega.',
          en: 'Internal audit with an executable checklist and verification against the deployed environment, with its findings fixed before delivery.',
        },
        evidence: [],
      },
    ],
    openItems: {
      es: ['La política de retención de las PQRS está en definición con la institución.'],
      en: ['The PQRS retention policy is being defined with the institution.'],
    },
    role: {
      es: 'En equipo de 2 (37 de 47 commits): autenticación del panel, PQRS de punta a punta, sedes, middleware, cabeceras de seguridad, retención, aprovisionamiento del entorno y gates de CI. La validación de adjuntos, los respaldos cifrados y la copia de PQRS por correo son del otro integrante.',
      en: 'In a 2-person team (37 of 47 commits): panel authentication, end-to-end PQRS, locations, middleware, security headers, retention, environment provisioning and CI gates. File validation, encrypted backups and the PQRS email copy belong to the other team member.',
    },
    links: [
      { label: { es: 'Sitio público', en: 'Public website' }, href: 'https://sanjoseipsputumayo.com.co/' },
    ],
  },
  {
    slug: 'carelink',
    categories: ['seguridad', 'desarrollo'],
    featured: true,
    kicker: {
      es: 'Plataforma clínica multi-tenant, implementación de referencia',
      en: 'Multi-tenant clinical platform, reference implementation',
    },
    summary: {
      es: 'Historia clínica, triage y coordinación entre especialistas para varias instituciones sobre una misma base, con el control de acceso y el cifrado aplicados en la base de datos y en cada petición.',
      en: 'Clinical history, triage and specialist coordination for several institutions on a shared database, with access control and encryption enforced in the database and on every request.',
    },
    seoDescription: {
      es: 'CareLink: plataforma clínica multi-tenant con cifrado AES-256-GCM por tenant, autorización revalidada en cada petición y registros firmados inmutables.',
      en: 'CareLink: multi-tenant clinical platform with per-tenant AES-256-GCM encryption, per-request authorization and immutable signed records.',
    },
    // STAR (2026-12-03). Mismos hechos ya verificados del caso; la lección
    // sale de tasks/lessons.md del repo, 2026-08-04 ("22 tests en verde sobre una aplicación que nunca arrancó").
    star: {
      situation: {
        es: 'En una plataforma clínica que comparten varias instituciones de salud sobre la misma base de datos, un error de acceso expone historias clínicas de otra institución, y un registro firmado que se puede editar deja de ser confiable. Es una implementación de referencia, no un sistema en uso.',
        en: 'On a clinical platform shared by several healthcare institutions over one database, an access mistake exposes another institution\'s medical records, and a signed record that can be edited is no longer trustworthy. It is a reference implementation, not a system in use.',
      },
      task: {
        es: 'Proyecto personal, hecho solo (46 de 46 commits), desde la especificación hasta las dos auditorías. El objetivo: que ningún registro firmado se pudiera editar, ni siquiera desde la base de datos, y que cada especialista viera solo los pacientes que le corresponden.',
        en: 'Personal project, built alone (46 of 46 commits), from the specification to both audits. The goal: no signed record could be edited, not even from the database, and each specialist could only see their own patients.',
      },
      action: {
        es: [
          'Puse la regla de inmutabilidad en la base de datos: un trigger de PostgreSQL rechaza la edición de un encuentro firmado aunque llegue por SQL directo.',
          'Cifré la información de salud con AES-256-GCM y una clave derivada por institución, para que la clave de una no abra los datos de otra.',
          'Revalido el permiso del especialista en cada petición contra el estado de la interconsulta: al cerrarla, pierde el acceso en la petición siguiente.',
          'Suprimí los reportes de grupos con menos de 5 pacientes, para que nadie pueda ser reidentificado.',
          'Hice la bitácora de auditoría de solo escritura: la base rechaza modificarla o borrarla.',
          'Lo validé con pruebas de integración contra PostgreSQL real, Semgrep con reglas propias, gitleaks y dos auditorías.',
        ],
        en: [
          'Put the immutability rule in the database: a PostgreSQL trigger rejects editing a signed encounter even through direct SQL.',
          'Encrypted health data with AES-256-GCM and a key derived per institution, so one institution\'s key cannot open another\'s data.',
          'Re-check the specialist\'s permission on every request against the referral status: once it is closed, access is gone on the next request.',
          'Suppressed reports for groups of fewer than 5 patients, so no one can be re-identified.',
          'Made the audit log append-only: the database rejects changing or deleting it.',
          'Validated it with integration tests against a real PostgreSQL, Semgrep with custom rules, gitleaks and two audits.',
        ],
      },
      result: {
        es: 'Los registros firmados no se pueden editar ni desde la base de datos, el acceso de un especialista se revoca en la petición siguiente y cada institución tiene su propia clave. La segunda auditoría, una batería manual de autorización (IDOR, cambio de rol, JWT y límite de intentos), encontró un hallazgo de severidad alta, que quedó corregido.',
        en: 'Signed records cannot be edited even from the database, a specialist\'s access is revoked on the next request and each institution has its own key. The second audit, a manual authorization battery (IDOR, role bypass, JWT and attempt limits), found one high-severity issue, which was fixed.',
      },
      lesson: {
        es: 'Tenía 22 pruebas en verde y la aplicación ni siquiera arrancaba: ninguna prueba cargaba el sistema completo, así que una pieza sin implementar pasó desapercibida. Añadí una prueba que solo arranca la aplicación y falla si algo no conecta. La regla que quedó: esa prueba va primero, porque es la que convierte "las pruebas pasan" en "el sistema funciona".',
        en: 'I had 22 green tests and the application would not even start: no test loaded the full system, so a missing piece went unnoticed. I added a test that only starts the application and fails if anything is not wired. The rule that stuck: that test goes first, because it is what turns "the tests pass" into "the system works".',
      },
    },
    stack: ['Java', 'Spring Boot', 'PostgreSQL 16', 'React 18', 'Vite', 'Docker', 'Flyway'],
    status: 'repositorio',
    dataFlow: {
      es: 'Navegador (SPA en React) → API en Spring Boot: el filtro JWT valida la firma RS256 antes de leer el payload → casos de uso que validan institución (tenant) y servicio en cada petición → adaptador de cifrado AES-256-GCM → PostgreSQL con un schema por institución y una bitácora de auditoría append-only.',
      en: 'Browser (React SPA) → Spring Boot API: the JWT filter validates the RS256 signature before reading the payload → use cases that validate institution (tenant) and service on every request → AES-256-GCM encryption adapter → PostgreSQL with one schema per institution and an append-only audit log.',
    },
    assets: {
      es: [
        'Información de salud (notas clínicas), cifrada en reposo',
        'Encuentros clínicos firmados',
        'Bitácora de auditoría',
        'Clave maestra de cifrado y claves derivadas por institución',
        'Par de claves RS256 de los JWT',
      ],
      en: [
        'Health information (clinical notes), encrypted at rest',
        'Signed clinical encounters',
        'Audit log',
        'Master encryption key and per-institution derived keys',
        'RS256 JWT key pair',
      ],
    },
    threatModel: doc(
      'carelink',
      'docs/SRS.md',
      { es: 'Threat model, docs/SRS.md §8.1', en: 'Threat model, docs/SRS.md §8.1' },
      '81-threat-model-stride-merged'
    ),
    threats: [
      {
        text: {
          es: 'Acceso a información de salud de otra institución por IDOR en la API.',
          en: 'Access to another institution’s health information through IDOR in the API.',
        },
      },
      {
        text: {
          es: 'Un especialista conserva el acceso al paciente después de cerrarse la interconsulta.',
          en: 'A specialist keeps access to the patient after the referral closes.',
        },
      },
      {
        text: {
          es: 'Re-identificación de pacientes cruzando agregados del motor de conocimiento.',
          en: 'Patient re-identification by cross-referencing knowledge engine aggregates.',
        },
      },
      {
        text: {
          es: 'Alteración de la bitácora de auditoría con acceso directo a la base.',
          en: 'Audit log tampering through direct database access.',
        },
      },
      {
        text: {
          es: 'JWT manipulado para escalar de rol.',
          en: 'Tampered JWT used to escalate role.',
        },
      },
    ],
    controlGroups: [
      {
        controls: [
          {
            title: {
              es: 'Trigger de PostgreSQL que bloquea la edición de encuentros firmados',
              en: 'PostgreSQL trigger that blocks edits to signed encounters',
            },
            why: {
              es: 'La regla vive en la base: rechaza el UPDATE aunque llegue desde un cliente SQL o una migración, no solo desde la API.',
              en: 'The rule lives in the database: it rejects the UPDATE even when it comes from a SQL client or a migration, not only from the API.',
            },
            evidence: [
              code('carelink', 'services/identity-service/src/main/resources/db/tenant/tenant_template.sql', 'L127-L140'),
            ],
          },
          {
            title: {
              es: 'Cifrado AES-256-GCM con clave derivada por institución',
              en: 'AES-256-GCM encryption with a per-institution derived key',
            },
            why: {
              es: 'IV aleatorio en cada operación y una clave por institución derivada con HMAC-SHA256: un volcado sin claves no se lee, y la clave de una institución no abre otra. Deuda declarada en el repo: la clave maestra vive en una variable de entorno, no en un KMS.',
              en: 'Random IV per operation and a per-institution key derived with HMAC-SHA256: a dump without keys cannot be read, and one institution’s key does not open another. Debt stated in the repo: the master key lives in an environment variable, not in a KMS.',
            },
            evidence: [
              code('carelink', 'services/identity-service/src/main/java/com/carelink/clinical/infrastructure/encryption/AesGcmEncryptionService.java', 'L45'),
              code('carelink', 'services/identity-service/src/main/java/com/carelink/clinical/infrastructure/encryption/AesGcmEncryptionService.java', 'L116-L118'),
            ],
          },
          {
            title: {
              es: 'Autorización revalidada en cada petición contra el estado de la interconsulta',
              en: 'Authorization revalidated on every request against the referral status',
            },
            why: {
              es: 'El permiso del especialista es un EXISTS sobre la interconsulta abierta, sin caché: cerrarla revoca el acceso en la siguiente petición, sin esperar a que caduque el token.',
              en: 'The specialist’s permission is an EXISTS over the open referral, with no cache: closing it revokes access on the next request, without waiting for the token to expire.',
            },
            evidence: [
              code('carelink', 'services/identity-service/src/main/java/com/carelink/clinical/infrastructure/persistence/JdbcInterconsultationRepository.java', 'L44-L63'),
            ],
          },
          {
            title: {
              es: 'Supresión de agregados clínicos con menos de 5 pacientes distintos',
              en: 'Suppression of clinical aggregates with fewer than 5 distinct patients',
            },
            why: {
              es: 'El umbral va dentro de la consulta (HAVING COUNT(DISTINCT patient_id)), así que el grupo pequeño nunca sale de la base: defensa contra la re-identificación.',
              en: 'The threshold sits inside the query (HAVING COUNT(DISTINCT patient_id)), so the small group never leaves the database: a defense against re-identification.',
            },
            evidence: [
              code('carelink', 'services/identity-service/src/main/java/com/carelink/clinical/infrastructure/persistence/JdbcKnowledgeEngineRepository.java', 'L89-L91'),
            ],
          },
          {
            title: {
              es: 'Bitácora de auditoría append-only',
              en: 'Append-only audit log',
            },
            why: {
              es: 'Triggers que rechazan UPDATE y DELETE sobre la bitácora: quién hizo qué queda registrado aunque alguien tenga acceso a la base.',
              en: 'Triggers that reject UPDATE and DELETE on the log: who did what stays recorded even for someone with database access.',
            },
            evidence: [
              code('carelink', 'services/identity-service/src/main/resources/db/tenant/tenant_template.sql', 'L63-L76'),
            ],
          },
        ],
      },
    ],
    verification: [
      {
        text: {
          es: 'Tests de integración contra PostgreSQL real: un encuentro firmado rechaza la edición, el acceso se revoca al cerrar la interconsulta, una columna con información de salud no se lee en claro y un paciente es invisible entre servicios.',
          en: 'Integration tests against real PostgreSQL: a signed encounter rejects edits, access is revoked when the referral closes, a health information column cannot be read in plain text and a patient is invisible across services.',
        },
        evidence: [
          code('carelink', 'services/identity-service/src/test/java/com/carelink/clinical/ClinicalEncounterLifecycleIT.java', 'L65'),
          code('carelink', 'services/identity-service/src/test/java/com/carelink/clinical/InterconsultationLifecycleIT.java', 'L57'),
          code('carelink', 'services/identity-service/src/test/java/com/carelink/clinical/infrastructure/encryption/PhiColumnCannotBeReadAsPlaintextIT.java'),
          code('carelink', 'services/identity-service/src/test/java/com/carelink/clinical/ServiceScopeIsolationIT.java', 'L71'),
        ],
      },
      {
        text: {
          es: 'CI en cada push: build con tests, Semgrep con reglas propias y gitleaks. OWASP dependency-check configurado; hoy no bloqueante hasta configurar la clave de NVD.',
          en: 'CI on every push: build with tests, Semgrep with custom rules and gitleaks. OWASP dependency-check configured; not blocking until the NVD key is set up.',
        },
        evidence: [
          code('carelink', '.github/workflows/ci.yml', 'L71-L101'),
          tree('carelink', '.semgrep', { es: 'Reglas Semgrep propias', en: 'Custom Semgrep rules' }),
        ],
      },
      {
        text: {
          es: 'Dos auditorías documentadas contra el sistema en ejecución: SAST, sqlmap y barrido de secretos; después, una batería manual de autorización (IDOR, bypass de rol, JWT, límite de intentos) que encontró y corrigió un hallazgo de severidad alta.',
          en: 'Two documented audits against the running system: SAST, sqlmap and a secrets sweep; then a manual authorization battery (IDOR, role bypass, JWT, rate limiting) that found and fixed one high severity finding.',
        },
        evidence: [
          code('carelink', 'docs/security/AUDIT-2026-08-06.md'),
          code('carelink', 'docs/security/AUDIT-2026-08-07.md'),
        ],
      },
    ],
    role: {
      es: 'Solo: 46 de 46 commits del repositorio. Especificación, arquitectura, backend, pruebas de integración y las dos auditorías.',
      en: 'Solo: 46 of the 46 commits in the repository. Specification, architecture, backend, integration tests and both audits.',
    },
    links: [
      { label: { es: 'Repositorio', en: 'Repository' }, href: REPO.carelink },
      doc(
        'carelink',
        'docs/SRS.md',
        { es: 'Sin demo pública, por diseño (SRS §1.6)', en: 'No public demo, by design (SRS §1.6)' },
        '16-nature-of-the-artifact-and-limits-of-use'
      ),
      tree('carelink', 'docs/adr', { es: 'ADRs', en: 'ADRs' }),
      doc('carelink', 'docs/portfolio/SCREENSHOTS.md', { es: 'Capturas del sistema', en: 'System screenshots' }),
    ],
    screenshot: {
      src: '/proyectos/carelink.png',
      alt: {
        es: 'Pantalla de CareLink mostrando el intento de editar un encuentro clínico ya firmado, rechazado con un error 409 por un trigger de la base de datos.',
        en: 'CareLink screen showing an attempt to edit an already signed clinical encounter, rejected with a 409 error by a database trigger.',
      },
    },
  },
  {
    slug: 'elevaforge',
    categories: ['desarrollo'],
    kicker: {
      es: 'Sitio y panel de administración de un estudio de software',
      en: 'Site and admin panel for a software studio',
    },
    summary: {
      es: 'Sitio en producción con panel de administración multi-cuenta, con autorización deny-by-default en la base de datos y todo el acceso a datos pasando por el servidor.',
      en: 'Production site with a multi-account admin panel, deny-by-default authorization in the database and all data access routed through the server.',
    },
    seoDescription: {
      es: 'ElevaForge: sitio en producción con Row Level Security deny-by-default, sesión firmada con HMAC y acceso a datos solo desde el servidor.',
      en: 'ElevaForge: production site with deny-by-default Row Level Security, an HMAC-signed session and server-only data access.',
    },
    // STAR (2026-12-03). Mismos hechos ya verificados del caso; la lección
    // sale de tasks/lessons.md del repo ("supabase-migrations.sql no existía pese a que el README lo referenciaba").
    star: {
      situation: {
        es: 'ElevaForge, el estudio de software que cofundé, necesitaba que su equipo editara el contenido del sitio desde un panel propio. Ni ese panel ni la clave pública que viaja al navegador podían convertirse en una puerta de entrada a los datos de los clientes potenciales que llegan por el formulario de contacto.',
        en: 'ElevaForge, the software studio I co-founded, needed its team to edit the site content from its own panel. Neither that panel nor the public key that travels to the browser could become a way into the data of the potential clients who write through the contact form.',
      },
      task: {
        es: 'Como cofundador y CTO, en un equipo de 3, me encargué de la arquitectura y la seguridad: migrar el sitio de Angular a Next.js 14, construir el panel multi-cuenta y diseñar la autorización.',
        en: 'As co-founder and CTO, in a team of 3, I owned architecture and security: migrating the site from Angular to Next.js 14, building the multi-account panel and designing authorization.',
      },
      action: {
        es: [
          'Dirigí la migración del sitio de Angular a Next.js 14 y construí el panel de administración multi-cuenta.',
          'Diseñé la autorización deny-by-default (todo cerrado salvo lo concedido): Row Level Security activa y sin políticas para usuarios anónimos ni autenticados; todo acceso a datos pasa por el servidor.',
          'Hice la sesión del panel con firma HMAC y una semilla propia, y comparaciones de credenciales en tiempo constante.',
          'Limité las peticiones por IP con la IP que entrega la plataforma, no la que declara el cliente, y validé el origen en todo lo que modifica datos.',
          'Configuré la CI: gitleaks, lint, typecheck, pruebas, build y e2e con Playwright.',
          'Escribí 99 de los 114 commits.',
        ],
        en: [
          'Led the site migration from Angular to Next.js 14 and built the multi-account admin panel.',
          'Designed deny-by-default authorization (everything closed unless granted): Row Level Security on and no policies for anonymous or authenticated users; all data access goes through the server.',
          'Built the panel session with an HMAC signature and its own seed, and constant-time credential comparisons.',
          'Rate-limited requests per IP using the IP the platform provides, not the one the client claims, and checked the origin on everything that changes data.',
          'Set up CI: gitleaks, lint, typecheck, tests, build and Playwright e2e.',
          'Wrote 99 of the 114 commits.',
        ],
      },
      result: {
        es: 'El sitio está en producción y el equipo lo edita desde su propio panel. Una prueba contra el proyecto real de Supabase con la clave pública (TC-06, 2026-07-22) confirmó que esa clave no permite leer ningún dato: los contactos devuelven una lista vacía y el resto, permiso denegado.',
        en: 'The site is in production and the team edits it from its own panel. A test against the real Supabase project with the public key (TC-06, 2026-07-22) confirmed that key cannot read any data: contacts return an empty list and everything else, permission denied.',
      },
      lesson: {
        es: 'La documentación no es evidencia: el README pedía ejecutar un archivo de migraciones que nunca existió en el repositorio, así que no había una fuente versionada del esquema ni de sus permisos, y por eso esos permisos no se podían verificar. Lo creé y el esquema quedó versionado junto al código.',
        en: 'Documentation is not evidence: the README asked to run a migrations file that never existed in the repository, so there was no versioned source for the schema or its permissions, and those permissions could not be verified. I created it and the schema is now versioned with the code.',
      },
    },
    stack: ['Next.js', 'TypeScript', 'Supabase', 'PostgreSQL', 'Upstash', 'Vercel'],
    status: 'produccion',
    dataFlow: {
      es: 'Navegador → rutas de servidor de Next.js (sesión de administrador en cookie firmada con HMAC, validación de origen, límite por IP) → Supabase con la service-role key, solo en el servidor. La anon key que llega al navegador no tiene ninguna política que le dé acceso.',
      en: 'Browser → Next.js server routes (admin session in an HMAC-signed cookie, origin validation, per-IP limit) → Supabase with the service-role key, server-side only. The anon key shipped to the browser has no policy that grants it access.',
    },
    assets: {
      es: [
        'Solicitudes de contacto (datos de clientes potenciales)',
        'Cuentas de administrador',
        'Contenido editable del sitio',
        'Service-role key y semilla de sesión',
      ],
      en: [
        'Contact requests (prospective client data)',
        'Admin accounts',
        'Editable site content',
        'Service-role key and session seed',
      ],
    },
    threatsHeading: {
      es: 'Hallazgos de la revisión de seguridad (SRS, F-01 a F-04)',
      en: 'Security review findings (SRS, F-01 to F-04)',
    },
    threatModel: doc(
      'elevaforge',
      'SRS-ElevaForge-v0.3.md',
      { es: 'SRS v0.3, F-01 a F-04 (L80 a L84)', en: 'SRS v0.3, F-01 to F-04 (L80 to L84)' },
      'L80-L84'
    ),
    threats: [
      {
        ref: 'F-02',
        text: {
          es: 'Lectura de las solicitudes de contacto con la anon key que viaja al navegador.',
          en: 'Reading contact requests with the anon key shipped to the browser.',
        },
      },
      {
        ref: 'F-01',
        text: {
          es: 'Límite de solicitudes evadible falsificando la IP de origen.',
          en: 'Rate limit bypassed by spoofing the source IP.',
        },
      },
      {
        ref: 'F-03',
        text: {
          es: 'Sesión de administrador firmada con una semilla acoplada a la service-role key.',
          en: 'Admin session signed with a seed coupled to the service-role key.',
        },
      },
      {
        ref: 'F-04',
        text: {
          es: 'Credencial de administrador heredada que sigue activa tras migrar a cuentas multi-admin.',
          en: 'Legacy admin credential still active after moving to multi-admin accounts.',
        },
      },
    ],
    controlGroups: [
      {
        controls: [
          {
            title: {
              es: 'Row Level Security deny-by-default',
              en: 'Deny-by-default Row Level Security',
            },
            why: {
              es: 'RLS activa y sin ninguna política para los roles anon ni authenticated: lo que no está concedido no existe. Todo el acceso pasa por el servidor con la service-role key, así que la clave pública no habilita ninguna consulta.',
              en: 'RLS enabled with no policy at all for the anon or authenticated roles: what is not granted does not exist. All access goes through the server with the service-role key, so the public key enables no query.',
            },
            evidence: [
              code('elevaforge', 'supabase/01-schema-and-rls.sql', 'L1-L13'),
              code('elevaforge', 'supabase/01-schema-and-rls.sql', 'L61-L63'),
            ],
          },
          {
            title: {
              es: 'Sesión propia firmada con HMAC y semilla dedicada',
              en: 'Own HMAC-signed session with a dedicated seed',
            },
            why: {
              es: 'La semilla de sesión es un secreto propio, sin respaldo en la service-role key, y las comparaciones de credenciales y firmas son en tiempo constante.',
              en: 'The session seed is its own secret, with no fallback to the service-role key, and credential and signature comparisons are constant-time.',
            },
            evidence: [code('elevaforge', 'lib/security/admin-session.ts', 'L22-L55')],
          },
          {
            title: {
              es: 'Límite por IP con la IP que entrega la plataforma',
              en: 'Per-IP limit using the IP the platform provides',
            },
            why: {
              es: 'La IP sale de la plataforma de despliegue, no de una cabecera que controle el cliente, y el contador vive en Upstash Redis.',
              en: 'The IP comes from the hosting platform, not from a client-controlled header, and the counter lives in Upstash Redis.',
            },
            evidence: [
              code('elevaforge', 'lib/security/rate-limit.ts', 'L158'),
              code('elevaforge', 'lib/security/client-ip.ts'),
            ],
          },
          {
            title: {
              es: 'Validación de origen en las rutas que modifican datos',
              en: 'Origin validation on data-changing routes',
            },
            why: {
              es: 'Defensa contra CSRF en el panel: una petición de otro origen se rechaza antes de tocar los datos.',
              en: 'CSRF defense for the panel: a request from another origin is rejected before it touches the data.',
            },
            evidence: [code('elevaforge', 'lib/security/csrf.ts', 'L22')],
          },
          {
            title: {
              es: 'Aviso de arranque si quedan credenciales heredadas',
              en: 'Startup warning when legacy credentials remain',
            },
            why: {
              es: 'Si coexisten administradores en la base y la credencial antigua por variable de entorno, el arranque lo avisa en lugar de dejarla pasar en silencio.',
              en: 'If database admins and the old environment-variable credential coexist, startup warns about it instead of letting it pass silently.',
            },
            evidence: [code('elevaforge', 'lib/security/admin-bootstrap-check.ts', 'L18')],
          },
        ],
      },
    ],
    verification: [
      {
        text: {
          es: 'Prueba TC-06 contra el proyecto real de Supabase con la anon key (2026-07-22): solicitudes de contacto devuelve una lista vacía, y administradores y contenido devuelven permiso denegado.',
          en: 'TC-06 test against the real Supabase project with the anon key (2026-07-22): contact requests return an empty list, and admins and content return permission denied.',
        },
        evidence: [doc('elevaforge', 'SRS-ElevaForge-v0.3.md', { es: 'SRS v0.3, F-02 (L82)', en: 'SRS v0.3, F-02 (L82)' }, 'L82')],
      },
      {
        text: {
          es: 'Tests unitarios de los controles: validación de origen, IP de cliente y comportamiento del límite cuando Redis no responde.',
          en: 'Unit tests for the controls: origin validation, client IP and rate limit behavior when Redis does not respond.',
        },
        evidence: [
          code('elevaforge', 'lib/security/csrf.test.ts'),
          code('elevaforge', 'lib/security/client-ip.test.ts'),
          code('elevaforge', 'lib/security/rate-limit-failopen.test.ts'),
        ],
      },
      {
        text: {
          es: 'CI del repositorio: gitleaks, lint, typecheck, tests, build y e2e con Playwright.',
          en: 'Repository CI: gitleaks, lint, typecheck, tests, build and Playwright e2e.',
        },
        evidence: [
          code('elevaforge', '.github/workflows/ci.yml'),
        ],
      },
    ],
    role: {
      es: 'En equipo de 3: 99 de 114 commits son míos (medido en Git). Arquitectura, autorización deny-by-default, migración a Next.js 14, panel de administración y CI.',
      en: 'In a 3-person team: 99 of the 114 commits are mine (measured in Git). Architecture, deny-by-default authorization, migration to Next.js 14, admin panel and CI.',
    },
    links: [
      { label: { es: 'elevaforge.com', en: 'elevaforge.com' }, href: 'https://www.elevaforge.com' },
      { label: { es: 'Repositorio', en: 'Repository' }, href: REPO.elevaforge },
      doc(
        'elevaforge',
        'SRS-ElevaForge-v0.3.md',
        { es: 'ADRs (SRS, Anexo A)', en: 'ADRs (SRS, Annex A)' },
        'L307'
      ),
    ],
    screenshot: {
      src: '/proyectos/elevaforge.png',
      alt: {
        es: 'Página de inicio de ElevaForge con el titular "Forjamos el motor digital de tu empresa".',
        en: 'ElevaForge home page with the headline "Forjamos el motor digital de tu empresa".',
      },
    },
  },
  {
    /*
     * Fuente: repo PRIVADO de rx-gmail-pdf (no se enlaza), revisado el
     * 2026-11-19 (autoría re-medida el 2026-12-03). Autoría: 80 de 80 commits de Luis. STRIDE: docs/SRS.md §7.
     * Estado: el SRS v2.8 dice que un pendiente institucional (R-10) bloquea
     * solo la puesta en producción. Luis confirma la puesta en producción para
     * el 2026-11-20: cambiar `status` a 'produccion' cuando esté corriendo, no
     * antes (tarea en tasks/todo.md). Sin remitente, rutas ni versiones exactas.
     */
    slug: 'radiografias-ips-san-jose',
    categories: ['desarrollo', 'pruebas'],
    kicker: {
      es: 'Herramienta interna de una IPS: radiografías del correo a PDF',
      en: 'Internal tool for a healthcare provider: X-rays from email to PDF',
    },
    summary: {
      es: 'Descarga cada hora hábil las radiografías panorámicas que un prestador envía por correo y las deja en PDF sin recodificar, listas para facturar, con el remitente verificado y la fidelidad comprobada.',
      en: 'Every business hour, downloads the panoramic X-rays a provider sends by email and stores them as PDF without re-encoding, ready for billing, with the sender verified and fidelity checked.',
    },
    seoDescription: {
      es: 'Herramienta que pasa radiografías del correo a PDF sin recodificar: OAuth de solo lectura, DKIM y DMARC, validación de imágenes y SHA-256.',
      en: 'Tool that turns emailed X-rays into PDF without re-encoding: read-only OAuth, DKIM and DMARC checks, image validation and SHA-256.',
    },
    // STAR (2026-12-03). Mismos hechos ya verificados del caso; la lección
    // sale de tasks/lessons.md del repo privado, 2026-11-03 ("Mejorar" una radiografía es alterarla).
    star: {
      situation: {
        es: 'En la misma IPS, el área de facturación necesita como soporte las radiografías que llegan por correo, y buscarlas a mano dejaba servicios sin facturar. Son imágenes de salud (Ley 1581 de 2012): la herramienta no podía alterar la imagen ni exponer el nombre del paciente.',
        en: 'At the same healthcare provider, billing needs the X-rays that arrive by email as supporting documents, and finding them by hand left services unbilled. They are health images (Law 1581 of 2012): the tool could not alter the image or expose the patient\'s name.',
      },
      task: {
        es: 'Lo hice solo (80 de 80 commits): especificación con modelo de amenazas, código, pruebas y manual de operación. El objetivo: que cada radiografía quedara en un PDF idéntico al original, lista para facturar, sin intervención manual.',
        en: 'Built alone (80 of 80 commits): specification with a threat model, code, tests and an operations runbook. The goal: every X-ray had to end up in a PDF identical to the original, ready for billing, with no manual steps.',
      },
      action: {
        es: [
          'Acepto solo correos con autenticidad comprobada: el primer veredicto del servidor de correo, con DMARC y DKIM del dominio del remitente.',
          'Valido cada imagen con límites de tamaño y de píxeles antes de procesarla.',
          'Convierto sin recodificar: el PDF incrusta los bytes originales del JPEG, y comparo el SHA-256 de la imagen extraída con el del original.',
          'Guardé los secretos en el almacén de credenciales del sistema operativo, y los avisos y logs nunca muestran datos del paciente.',
          'Separé los entornos de producción y de prueba: el desarrollo no tiene acceso a radiografías reales.',
          'La CI exige cobertura de ramas del 85 % global y del 100 % en los módulos de saneamiento y autenticidad.',
        ],
        en: [
          'Only accept emails with proven authenticity: the mail server\'s first verdict, with DMARC and DKIM from the sender\'s domain.',
          'Validate every image with size and pixel limits before processing it.',
          'Convert without re-encoding: the PDF embeds the original JPEG bytes, and I compare the SHA-256 of the extracted image with the original.',
          'Kept secrets in the operating system credential store, and notifications and logs never show patient data.',
          'Separated production and test environments: development has no access to real X-rays.',
          'CI requires 85% overall branch coverage and 100% in the sanitizing and authenticity modules.',
        ],
      },
      result: {
        es: 'Cada radiografía que llega por correo queda en un PDF idéntico al original, lista para facturar, sin búsquedas manuales. La herramienta está lista; la puesta en producción depende de un pendiente de la institución.',
        en: 'Every X-ray that arrives by email ends up in a PDF identical to the original, ready for billing, with no manual searching. The tool is ready; going live depends on a pending item on the institution\'s side.',
      },
      lesson: {
        es: '"Mejorar" una radiografía es alterarla. Ante la idea de subir la calidad de la imagen, la decisión fue no tocarla: en una imagen diagnóstica, la fidelidad se demuestra con un hash de los bytes, no a simple vista.',
        en: '"Improving" an X-ray is altering it. Faced with the idea of enhancing image quality, the decision was not to touch it: in a diagnostic image, fidelity is proven with a hash of the bytes, not by eye.',
      },
    },
    stack: ['Python', 'Gmail API', 'OAuth 2.0', 'img2pdf', 'Pillow', 'SQLite', 'Windows'],
    status: 'preproduccion',
    privateRepo: true,
    dataFlow: {
      es: 'Programador de tareas (cada hora hábil) → lectura del buzón dedicado con OAuth de solo lectura → verificación del veredicto DKIM y DMARC del servidor de correo → validación del JPEG → conversión a PDF sin recodificar y comparación SHA-256 → escritura en una carpeta local con disco cifrado, organizada por año y mes. Un monitor externo avisa si deja de correr.',
      en: 'Task Scheduler (every business hour) → read-only OAuth access to the dedicated mailbox → check of the mail server DKIM and DMARC verdict → JPEG validation → PDF conversion without re-encoding and SHA-256 comparison → write to a local folder on an encrypted disk, organized by year and month. An external monitor alerts if it stops running.',
    },
    assets: {
      es: [
        'Radiografías e identidad del paciente',
        'Token de acceso al buzón',
        'Integridad y disponibilidad de los PDF',
        'Estado local que relaciona correos y archivos',
      ],
      en: [
        'X-rays and patient identity',
        'Mailbox access token',
        'Integrity and availability of the PDFs',
        'Local state linking emails and files',
      ],
    },
    architecture: [
      {
        label: { es: 'Entrada', en: 'Input' },
        detail: {
          es: 'Buzón dedicado, OAuth con permiso de solo lectura.',
          en: 'Dedicated mailbox, OAuth with read-only scope.',
        },
      },
      {
        label: { es: 'Verificación', en: 'Verification' },
        detail: {
          es: 'Remitente exacto, DKIM y DMARC; JPEG válido y dentro de los límites.',
          en: 'Exact sender, DKIM and DMARC; valid JPEG within limits.',
        },
      },
      {
        label: { es: 'Conversión', en: 'Conversion' },
        detail: {
          es: 'PDF sin recodificar; SHA-256 del JPEG incrustado igual al original.',
          en: 'PDF without re-encoding; SHA-256 of the embedded JPEG equal to the original.',
        },
      },
      {
        label: { es: 'Salida', en: 'Output' },
        detail: {
          es: 'Carpeta local en disco cifrado, archivos completos e inmutables; monitor externo y avisos locales de catálogo cerrado.',
          en: 'Local folder on an encrypted disk, complete and immutable files; external monitor and closed-catalog local alerts.',
        },
      },
    ],
    threatNote: {
      es: 'Modelo de amenazas STRIDE del SRS del proyecto (repositorio privado).',
      en: 'STRIDE threat model in the project SRS (private repository).',
    },
    threats: [
      {
        ref: 'T-01',
        stride: 'Spoofing',
        text: { es: 'Correo falsificado del remitente.', en: 'Forged email from the sender.' },
      },
      {
        ref: 'T-03',
        stride: 'Tampering / Elevation of Privilege',
        text: {
          es: 'Recorrido de rutas o nombre de archivo reservado.',
          en: 'Path traversal or reserved file name.',
        },
      },
      {
        ref: 'T-04',
        stride: 'Denial of Service / Elevation of Privilege',
        text: {
          es: 'JPEG malformado o bomba de descompresión.',
          en: 'Malformed JPEG or decompression bomb.',
        },
      },
      {
        ref: 'T-05',
        stride: 'Information Disclosure',
        text: { es: 'Robo del token de acceso al buzón.', en: 'Theft of the mailbox access token.' },
      },
      {
        ref: 'T-06',
        stride: 'Information Disclosure',
        text: {
          es: 'Nombre del paciente en la pantalla de bloqueo, los logs o el monitor.',
          en: 'Patient name on the lock screen, in logs or in the monitor.',
        },
      },
    ],
    controlGroups: [
      {
        controls: [
          {
            title: { es: 'Autenticidad del remitente', en: 'Sender authenticity' },
            why: {
              es: 'Solo cuenta el primer veredicto de autenticación del servidor de correo, y exige DMARC y DKIM del dominio del remitente: un veredicto inyectado más abajo en las cabeceras no pasa.',
              en: 'Only the first authentication verdict from the mail server counts, and it requires DMARC and DKIM for the sender domain: a verdict injected further down the headers does not pass.',
            },
            evidence: [],
          },
          {
            title: { es: 'Validación de imagen sin atajos', en: 'Image validation without shortcuts' },
            why: {
              es: 'Límite de tamaño y límite de píxeles activo; incluso el aviso de bomba de descompresión se trata como rechazo.',
              en: 'Size limit and an active pixel limit; even the decompression bomb warning is treated as a rejection.',
            },
            evidence: [],
          },
          {
            title: { es: 'Conversión sin pérdida, comprobada', en: 'Lossless conversion, checked' },
            why: {
              es: 'El PDF incrusta los bytes originales del JPEG y se compara el SHA-256 del JPEG extraído con el original: en una imagen diagnóstica, recodificar es un riesgo de integridad.',
              en: 'The PDF embeds the original JPEG bytes and the SHA-256 of the extracted JPEG is compared with the original: in a diagnostic image, re-encoding is an integrity risk.',
            },
            evidence: [],
          },
          {
            title: { es: 'Nombres saneados y escritura atómica', en: 'Sanitized names and atomic writes' },
            why: {
              es: 'Se neutralizan el recorrido de rutas y los nombres reservados de Windows, y los temporales nunca se escriben en la carpeta que leen los usuarios.',
              en: 'Path traversal and reserved Windows names are neutralized, and temporary files are never written to the folder users read.',
            },
            evidence: [],
          },
          {
            title: { es: 'Secretos fuera de archivos', en: 'Secrets out of files' },
            why: {
              es: 'Los cuatro secretos viven en el almacén de credenciales del sistema operativo, nunca en archivos, variables de entorno, logs ni el repositorio.',
              en: 'The four secrets live in the operating system credential store, never in files, environment variables, logs or the repository.',
            },
            evidence: [],
          },
          {
            title: { es: 'Avisos y logs sin datos del paciente', en: 'Alerts and logs without patient data' },
            why: {
              es: 'Las notificaciones salen de un catálogo cerrado de mensajes fijos (solo se pasa un índice) y los logs nunca registran nombres de archivo ni asuntos.',
              en: 'Notifications come from a closed catalog of fixed messages (only an index is passed) and logs never record file names or subjects.',
            },
            evidence: [],
          },
        ],
      },
    ],
    verification: [
      {
        text: {
          es: 'La CI instala dependencias con hash obligatorio y exige cobertura de ramas del 85 % global y del 100 % en los módulos de saneamiento y autenticidad, además de pip-audit y gitleaks sobre el historial.',
          en: 'CI installs dependencies with mandatory hashes and requires 85% overall branch coverage and 100% on the sanitization and authenticity modules, plus pip-audit and gitleaks across the history.',
        },
        evidence: [],
      },
      {
        text: {
          es: 'Desarrollo aislado de los datos reales: entornos de producción y prueba separados, sin acceso del entorno de desarrollo a radiografías ni a secretos de producción.',
          en: 'Development isolated from real data: separate production and test environments, with no access from the development environment to X-rays or production secrets.',
        },
        evidence: [],
      },
    ],
    role: {
      es: 'Solo (80 de 80 commits): especificación con modelo de amenazas STRIDE y 13 ADR, código, pruebas y runbook de operación.',
      en: 'Solo (80 of 80 commits): specification with a STRIDE threat model and 13 ADRs, code, tests and operations runbook.',
    },
    links: [],
  },
  {
    slug: 'tributary',
    categories: ['desarrollo', 'pruebas', 'seguridad'],
    kicker: {
      es: 'Motor de facturación electrónica multirrégimen, implementación de referencia',
      en: 'Multi-regime e-invoicing engine, reference implementation',
    },
    summary: {
      es: 'Facturación electrónica para ventas entre Colombia, España y Alemania, con la inmutabilidad fiscal aplicada en PostgreSQL, 13 controles de seguridad y 4 gates independientes en CI. El quickstart lo levanta todo en menos de 3 minutos.',
      en: 'E-invoicing for sales across Colombia, Spain and Germany, with fiscal immutability enforced in PostgreSQL, 13 security controls and 4 independent CI gates. The quickstart brings it all up in under 3 minutes.',
    },
    seoDescription: {
      es: 'Tributary: facturación electrónica multirrégimen con inmutabilidad fiscal en PostgreSQL, crypto-shredding, threat model STRIDE y 13 controles verificados.',
      en: 'Tributary: multi-regime e-invoicing with fiscal immutability in PostgreSQL, crypto-shredding, a STRIDE threat model and 13 verified controls.',
    },
    // STAR (2026-12-03). Mismos hechos ya verificados del caso; la lección
    // sale de tasks/lessons.md del repo, L-004 (Una regla que nunca se vio fallar no prueba nada).
    star: {
      situation: {
        es: 'Una venta entre países puede tener que emitirse bajo tres regímenes fiscales distintos. Un documento fiscal emitido no puede alterarse sin que se note, y si se pierde la respuesta de la autoridad, reintentar puede duplicar un documento legal. Es una implementación de referencia, no certificada para producción.',
        en: 'A cross-border sale may have to be issued under three different tax regimes. An issued tax document cannot be altered without it showing, and if the authority\'s response is lost, retrying can duplicate a legal document. It is a reference implementation, not certified for production.',
      },
      task: {
        es: 'Lo hice solo (80 de 80 commits): especificación, dominio, adaptadores por país, verificación y CI. El objetivo: emitir una venta en los tres regímenes con registros inmutables y verificables.',
        en: 'Built alone (80 of 80 commits): specification, domain, per-country adapters, verification and CI. The goal: issue one sale under the three regimes with immutable, verifiable records.',
      },
      action: {
        es: [
          'Hice de la inmutabilidad una garantía de la base de datos: triggers y permisos revocados impiden modificar o borrar un registro, incluso con credenciales válidas. Una corrección es una fila nueva.',
          'Encadené los registros con hashes y escribí un verificador que señala el registro exacto donde la cadena se rompe.',
          'Ante una respuesta perdida, el sistema consulta el estado real antes de reintentar, con una clave de idempotencia determinista.',
          'Endurecí el procesamiento de XML en una única fábrica de parsers, y ArchUnit impide crearlos en otro lugar.',
          'Usé crypto-shredding: borrar los datos personales destruye su clave y deja intacto el registro fiscal.',
          'Monté 4 controles independientes en la CI: pruebas, Semgrep con reglas propias, Trivy y gitleaks.',
        ],
        en: [
          'Made immutability a database guarantee: triggers and revoked permissions stop anyone from changing or deleting a record, even with valid credentials. A correction is a new row.',
          'Chained the records with hashes and wrote a verifier that points to the exact record where the chain breaks.',
          'When a response is lost, the system checks the real status before retrying, with a deterministic idempotency key.',
          'Hardened XML processing in a single parser factory, and ArchUnit prevents creating parsers anywhere else.',
          'Used crypto-shredding: deleting personal data destroys its key and leaves the tax record intact.',
          'Set up 4 independent CI gates: tests, Semgrep with custom rules, Trivy and gitleaks.',
        ],
      },
      result: {
        es: 'Una misma venta se emite en los tres regímenes con registros inmutables y una cadena de hashes verificable. Cada uno de los 13 controles de seguridad tiene una prueba con criterio binario de aprobado o fallado, y el proyecto completo se levanta con Docker Compose en menos de 3 minutos.',
        en: 'One sale is issued under the three regimes with immutable records and a verifiable hash chain. Each of the 13 security controls has a test with a binary pass or fail criterion, and the whole project starts with Docker Compose in under 3 minutes.',
      },
      lesson: {
        es: 'Una regla de detección que nunca se vio fallar no prueba nada: puede pasar en verde sobre código vulnerable y dar una confianza falsa. Por eso cada regla de Semgrep se prueba primero contra casos vulnerables a propósito, y la CI verifica que los detecte.',
        en: 'A detection rule you have never seen fail proves nothing: it can pass green on vulnerable code and give false confidence. That is why every Semgrep rule is first tested against deliberately vulnerable cases, and CI checks that it catches them.',
      },
    },
    stack: ['Java 21', 'Spring Boot', 'PostgreSQL 16', 'Flyway', 'React 19', 'Testcontainers', 'Docker'],
    status: 'repositorio',
    dataFlow: {
      es: 'Operador (máquina a máquina, OAuth2 con JWT RS256) → API con RBAC → casos de uso → adaptadores por país (Colombia en sandbox, España sin remisión, Alemania validada con el validador oficial) → PostgreSQL con cadena de hashes SHA-256, triggers de inmutabilidad y bitácora append-only. Los datos personales del comprador se cifran con una clave por titular.',
      en: 'Operator (machine to machine, OAuth2 with RS256 JWT) → API with RBAC → use cases → per-country adapters (Colombia in sandbox, Spain without submission, Germany validated with the official validator) → PostgreSQL with a SHA-256 hash chain, immutability triggers and an append-only audit log. Buyer personal data is encrypted with a per-subject key.',
    },
    assets: {
      es: [
        'Cadena de registros fiscales',
        'Credenciales OAuth2 del operador tecnológico',
        'Datos personales de compradores',
        'Claves de cifrado por titular',
        'Consecutivo de numeración',
        'Bitácora de auditoría',
      ],
      en: [
        'Fiscal record chain',
        'OAuth2 credentials of the e-invoicing provider',
        'Buyer personal data',
        'Per-subject encryption keys',
        'Invoice numbering sequence',
        'Audit log',
      ],
    },
    threatModel: doc(
      'tributary',
      'docs/SRS-tributary.md',
      { es: 'Threat model, docs/SRS-tributary.md §7', en: 'Threat model, docs/SRS-tributary.md §7' },
      '7-threat-model'
    ),
    threats: [
      {
        ref: 'T-001',
        stride: 'Tampering',
        text: {
          es: 'Alteración de un registro fiscal con acceso directo a la base de datos.',
          en: 'Alteration of a fiscal record through direct database access.',
        },
      },
      {
        ref: 'T-002',
        stride: 'Tampering / Repudiation',
        text: {
          es: 'Emisión duplicada tras una respuesta perdida.',
          en: 'Duplicate issuance after a lost response.',
        },
      },
      {
        ref: 'T-003',
        stride: 'Information Disclosure',
        text: {
          es: 'Fuga del secreto OAuth2 del operador en el repositorio o en los logs.',
          en: 'Leak of the provider’s OAuth2 secret in the repository or the logs.',
        },
      },
      {
        ref: 'T-004',
        stride: 'Tampering / DoS / Information Disclosure',
        text: {
          es: 'XXE y expansión de entidades al parsear XML de terceros.',
          en: 'XXE and entity expansion when parsing third-party XML.',
        },
      },
      {
        ref: 'T-011',
        stride: 'Spoofing',
        text: {
          es: 'Token falsificado con algoritmo none o por confusión de algoritmo.',
          en: 'Token forged with the none algorithm or through algorithm confusion.',
        },
      },
    ],
    controlGroups: [
      {
        controls: [
          {
            title: {
              es: 'Triggers de inmutabilidad y REVOKE sobre el rol de la aplicación',
              en: 'Immutability triggers and REVOKE on the application role',
            },
            why: {
              es: 'La inmutabilidad es una garantía de la base, no de la aplicación: rechaza UPDATE y DELETE incluso desde psql con credenciales válidas. Una corrección es una fila nueva que referencia a la anterior.',
              en: 'Immutability is a database guarantee, not an application promise: it rejects UPDATE and DELETE even from psql with valid credentials. A correction is a new row referencing the previous one.',
            },
            evidence: [
              code('tributary', 'tributary-persistence/src/main/resources/db/migration/V3__immutability_triggers.sql', 'L22-L40'),
              code('tributary', 'tributary-persistence/src/main/resources/db/migration/V5__application_roles.sql', 'L17'),
              code('tributary', 'docs/adr/ADR-002-chain-integrity-in-postgresql.md'),
            ],
          },
          {
            title: {
              es: 'Verificador de la cadena de hashes',
              en: 'Hash chain verifier',
            },
            why: {
              es: 'Si alguien desactiva el trigger y altera una fila, el verificador recalcula la cadena y señala el registro exacto donde falla.',
              en: 'If someone disables the trigger and alters a row, the verifier recomputes the chain and points at the exact record where it breaks.',
            },
            evidence: [code('tributary', 'tributary-persistence/src/main/java/com/tributary/persistence/ChainVerifier.java', 'L61')],
          },
          {
            title: {
              es: 'Idempotencia por clave determinista y reconciliación antes de reintentar',
              en: 'Deterministic-key idempotency and reconciliation before retrying',
            },
            why: {
              es: 'Una respuesta perdida no se arregla reintentando (duplica un documento legal) ni dejando de reintentar (pierde uno legítimo): se consulta el estado real antes de decidir.',
              en: 'A lost response is not fixed by retrying (it duplicates a legal document) or by not retrying (it loses a legitimate one): the real state is queried before deciding.',
            },
            evidence: [
              code('tributary', 'tributary-application/src/main/java/com/tributary/application/usecase/ReconcileInvoiceUseCase.java'),
              code('tributary', 'docs/adr/ADR-003-idempotency-and-reconciliation.md'),
            ],
          },
          {
            title: {
              es: 'Fábrica única de parsers XML endurecidos',
              en: 'Single factory of hardened XML parsers',
            },
            why: {
              es: 'DOCTYPE deshabilitado y procesamiento seguro activado en el único sitio que crea parsers; ArchUnit impide instanciarlos fuera de él.',
              en: 'DOCTYPE disabled and secure processing enabled in the only place that creates parsers; ArchUnit forbids instantiating them anywhere else.',
            },
            evidence: [
              code('tributary', 'tributary-adapter-de-en16931/src/main/java/com/tributary/adapter/de/SecureXmlFactory.java', 'L68-L71'),
            ],
          },
          {
            title: {
              es: 'Algoritmo del JWT fijado a RS256',
              en: 'JWT algorithm pinned to RS256',
            },
            why: {
              es: 'El verificador solo acepta RS256: un token con alg none o uno HS256 firmado con la clave pública se rechaza.',
              en: 'The verifier only accepts RS256: a token with alg none or an HS256 token signed with the public key is rejected.',
            },
            evidence: [code('tributary', 'tributary-api/src/main/java/com/tributary/api/security/SecurityConfig.java', 'L61')],
          },
          {
            title: {
              es: 'Crypto-shredding para conciliar el borrado RGPD con la retención fiscal',
              en: 'Crypto-shredding to reconcile GDPR erasure with fiscal retention',
            },
            why: {
              es: 'Los datos personales se cifran con una clave por titular y borrar destruye la clave, no la fila: el registro fiscal sigue íntegro y el dato personal queda ilegible.',
              en: 'Personal data is encrypted with a per-subject key and erasure destroys the key, not the row: the fiscal record stays intact and the personal data becomes unreadable.',
            },
            evidence: [
              code('tributary', 'tributary-persistence/src/main/java/com/tributary/persistence/JdbcKeyVaultRepository.java', 'L59-L61'),
              code('tributary', 'docs/adr/ADR-004-crypto-shredding.md'),
            ],
          },
        ],
      },
    ],
    verification: [
      {
        text: {
          es: 'Matriz de 13 controles, cada uno con herramienta, comando y criterio binario de aprobado o fallado (sqlmap, psql, payload XXE, gitleaks, ArchUnit, tokens manipulados, test de caos).',
          en: 'Matrix of 13 controls, each with a tool, a command and a binary pass or fail criterion (sqlmap, psql, XXE payload, gitleaks, ArchUnit, tampered tokens, chaos test).',
        },
        evidence: [
          doc('tributary', 'docs/SRS-tributary.md', { es: 'SRS §9A', en: 'SRS §9A' }, '9a-matriz-de-verificación-de-controles'),
        ],
      },
      {
        text: {
          es: 'Tests automatizados de los controles: tokens con alg none y por confusión de algoritmo rechazados con 401, detección de manipulación en la cadena, aislamiento del dominio y ausencia de hosts de la autoridad fiscal en el QR.',
          en: 'Automated tests for the controls: alg none and algorithm confusion tokens rejected with 401, tamper detection in the chain, domain isolation and no tax authority hosts in the QR code.',
        },
        evidence: [
          code('tributary', 'tributary-api/src/test/java/com/tributary/api/RbacAndJwtIntegrationTest.java', 'L146-L169'),
          code('tributary', 'tributary-persistence/src/test/java/com/tributary/persistence/ChainVerifierTest.java', 'L82'),
          code('tributary', 'tributary-api/src/test/java/com/tributary/architecture/ArchitectureTest.java'),
          code('tributary', 'tributary-adapter-es-verifactu/src/test/java/com/tributary/adapter/es/VerifactuQrGeneratorTest.java', 'L57'),
        ],
      },
      {
        text: {
          es: '4 gates independientes en CI: build con tests, SAST con Semgrep (reglas propias probadas contra fixtures vulnerables), SCA con Trivy que bloquea en HIGH y CRITICAL, y gitleaks sobre todo el historial.',
          en: '4 independent CI gates: build with tests, SAST with Semgrep (custom rules proven against vulnerable fixtures), SCA with Trivy blocking on HIGH and CRITICAL, and gitleaks across the full history.',
        },
        evidence: [
          code('tributary', '.github/workflows/ci.yml', 'L17-L90'),
          code('tributary', '.github/workflows/ci.yml', 'L126-L139'),
          tree('tributary', '.semgrep', { es: 'Reglas y fixtures de Semgrep', en: 'Semgrep rules and fixtures' }),
        ],
      },
      {
        text: {
          es: 'El quickstart levanta todo el stack con Docker Compose en menos de 3 minutos.',
          en: 'The quickstart brings the whole stack up with Docker Compose in under 3 minutes.',
        },
        evidence: [doc('tributary', 'README.md', { es: 'Quickstart', en: 'Quickstart' }, 'quickstart')],
      },
    ],
    role: {
      es: 'Solo: 80 de 80 commits del repositorio. Especificación, dominio, adaptadores, verificación y CI.',
      en: 'Solo: 80 of the 80 commits in the repository. Specification, domain, adapters, verification and CI.',
    },
    links: [
      { label: { es: 'Repositorio', en: 'Repository' }, href: REPO.tributary },
      doc(
        'tributary',
        'README.md',
        { es: 'Probarlo en local: quickstart en menos de 3 minutos', en: 'Try it locally: quickstart in under 3 minutes' },
        'quickstart'
      ),
      doc(
        'tributary',
        'docs/adr/ADR-011-infrastructure-ready-not-deployed.md',
        { es: 'Sin demo pública, por diseño (ADR-011)', en: 'No public demo, by design (ADR-011)' }
      ),
      code('tributary', 'docs/adr/README.md'),
      doc('tributary', 'docs/portfolio.md', { es: 'Resumen técnico', en: 'Technical writeup' }),
    ],
    screenshot: {
      src: '/proyectos/tributary.png',
      width: 1280,
      height: 1000,
      alt: {
        es: 'Interfaz de Tributary verificando una cadena fiscal: el resultado es BROKEN, nombra el registro roto y muestra el hash almacenado junto al recalculado.',
        en: 'Tributary interface verifying a fiscal chain: the result is BROKEN, it names the broken record and shows the stored hash next to the recomputed one.',
      },
    },
  },
  {
    slug: 'koa',
    categories: ['desarrollo'],
    kicker: {
      es: 'Landing de lista de espera y tienda bilingüe de demostración',
      en: 'Waitlist landing page and bilingual demo store',
    },
    summary: {
      es: 'Un formulario público y un checkout: precios recalculados en el servidor y defensa contra automatización con Turnstile, confirmación por correo y límite por IP.',
      en: 'A public form and a checkout: prices recalculated on the server and anti-automation defense with Turnstile, email confirmation and a per-IP limit.',
    },
    seoDescription: {
      es: 'KOA: precios recalculados en el servidor y defensa contra automatización con Turnstile, confirmación por correo y límite de solicitudes por IP.',
      en: 'KOA: server-side price recalculation and anti-automation defense with Turnstile, email confirmation and per-IP rate limiting.',
    },
    // STAR (2026-12-03). Mismos hechos ya verificados del caso; la lección
    // sale de lessons.md de koa-store, 2026-07-29 (INCIDENTE: sqlmap contra un endpoint con efectos reales).
    star: {
      situation: {
        es: 'Un formulario público y un checkout son lo primero que atacan los bots y quien manipula peticiones. En una landing de lista de espera y una tienda de demostración, la lista tenía que medir interés real y el total de una compra no podía venir del navegador.',
        en: 'A public form and a checkout are the first things bots and request tamperers go after. On a waitlist landing page and a demo store, the waitlist had to measure real interest and a purchase total could not come from the browser.',
      },
      task: {
        es: 'Lo hice solo, en dos repositorios (17 commits en la landing y 6 en la tienda). El objetivo: construir la landing y la tienda con sus controles contra el abuso y contra la manipulación de precios.',
        en: 'Built alone, across two repositories (17 commits on the landing page and 6 on the store). The goal: build the landing page and the store with their controls against abuse and price tampering.',
      },
      action: {
        es: [
          'Recalculo los precios en el servidor desde el catálogo: un precio o un subtotal enviado por el navegador se ignora.',
          'Dejé el checkout simulado y sin campos de tarjeta, para no custodiar datos de pago.',
          'Verifico Turnstile en el servidor y puse un límite de solicitudes por IP, guardando la IP como hash.',
          'Exigí confirmación por correo: una dirección solo cuenta cuando su dueño abre el enlace.',
          'Configuré la CI con CodeQL, auditoría de dependencias, gitleaks y Lighthouse CI.',
        ],
        en: [
          'Recalculate prices on the server from the catalog: a price or subtotal sent by the browser is ignored.',
          'Kept checkout simulated and without card fields, so there is no payment data to hold.',
          'Verify Turnstile on the server and added a per-IP request limit, storing the IP as a hash.',
          'Required email confirmation: an address only counts once its owner opens the link.',
          'Set up CI with CodeQL, dependency auditing, gitleaks and Lighthouse CI.',
        ],
      },
      result: {
        es: 'El precio siempre sale del servidor y la lista de espera solo cuenta correos confirmados. Las pruebas lo comprueban: el carrito ignora un precio inyectado, el sexto intento en 10 minutos desde la misma IP recibe un 429 y un envío con el campo trampa lleno no se guarda.',
        en: 'The price always comes from the server and the waitlist only counts confirmed emails. The tests prove it: the cart ignores an injected price, the sixth attempt in 10 minutes from the same IP gets a 429, and a submission with the honeypot filled in is not stored.',
      },
      lesson: {
        es: 'Una prueba de seguridad contra un sistema con efectos reales tiene costos reales: un sqlmap contra el formulario de la tienda, con la configuración real cargada, envió unos 200 correos de prueba a una bandeja real. Limpié los datos y repetí la prueba contra una base local sin envío de correo. La regla que quedó: antes de cualquier prueba automatizada masiva, primero se neutralizan los efectos reales (correo, base de datos, pagos).',
        en: 'A security test against a system with real side effects has real costs: a sqlmap run against the store form, with the real configuration loaded, sent about 200 test emails to a real inbox. I cleaned up the data and reran the test against a local database with email disabled. The rule that stuck: before any mass automated test, real side effects (email, database, payments) are neutralized first.',
      },
    },
    stack: ['Astro', 'React', 'TypeScript', 'Neon Postgres', 'Upstash', 'Turnstile', 'Resend', 'Vercel'],
    status: 'demo',
    dataFlow: {
      es: 'Landing: formulario → endpoint de servidor (límite por IP con hash en Upstash → verificación de Turnstile → validación) → Neon Postgres en estado pendiente → correo de confirmación con token. Tienda: carrito anónimo en sesión → el servidor recotiza cada línea contra el catálogo → checkout simulado, sin pagos reales.',
      en: 'Landing: form → server endpoint (per-IP limit with a hashed IP in Upstash → Turnstile verification → validation) → Neon Postgres in pending state → confirmation email with a token. Store: anonymous session cart → the server reprices every line against the catalog → simulated checkout, no real payments.',
    },
    assets: {
      es: [
        'Lista de espera (correos)',
        'Reputación de envío del dominio de correo',
        'Integridad de precios y totales',
        'Datos de contacto de la tienda',
      ],
      en: [
        'Waitlist (email addresses)',
        'Sending reputation of the email domain',
        'Price and total integrity',
        'Store contact data',
      ],
    },
    threatModel: doc(
      'koaStore',
      'SRS-sitio-web-demo-KOA.md',
      { es: 'Threat model de la tienda (SRS)', en: 'Store threat model (SRS)' },
      'L331'
    ),
    threats: [
      {
        ref: 'T2',
        stride: 'Tampering',
        text: {
          es: 'Manipulación del precio o del total en la petición del carrito o del checkout.',
          en: 'Tampering with the price or total in the cart or checkout request.',
        },
      },
      {
        ref: 'T6',
        stride: 'Denial of Service',
        text: {
          es: 'Inundación de formularios o del checkout.',
          en: 'Flooding of forms or the checkout.',
        },
      },
      {
        ref: 'T10',
        stride: 'Spoofing / Info Disclosure',
        text: {
          es: 'Uso del checkout como relé de spam hacia correos de terceros.',
          en: 'Use of the checkout as a spam relay to third-party addresses.',
        },
      },
      {
        text: {
          es: 'Bots que llenan la lista de espera o apuntan a terceros sin su consentimiento.',
          en: 'Bots filling the waitlist or signing up third parties without consent.',
        },
      },
    ],
    controlGroups: [
      {
        heading: { es: 'Seguridad de lógica de negocio', en: 'Business logic security' },
        controls: [
          {
            title: {
              es: 'Precios recalculados en el servidor',
              en: 'Prices recalculated on the server',
            },
            why: {
              es: 'El precio unitario sale siempre del catálogo, nunca del estado que envía el navegador: un precio o un subtotal inyectado se ignora.',
              en: 'The unit price always comes from the catalog, never from the state the browser sends: an injected price or subtotal is ignored.',
            },
            evidence: [
              code('koaStore', 'src/lib/cart.ts', 'L145-L160'),
              code('koaStore', 'src/pages/api/checkout/simulate.ts', 'L51'),
            ],
          },
          {
            title: {
              es: 'Checkout simulado, sin campos de tarjeta',
              en: 'Simulated checkout, no card fields',
            },
            why: {
              es: 'No se procesa ningún pago real y no existe un campo donde escribir una tarjeta, así que no hay datos de pago que custodiar. La interfaz lo dice.',
              en: 'No real payment is processed and there is no field to type a card into, so there is no payment data to safeguard. The interface says so.',
            },
            evidence: [
              code('koaStore', 'README.md', 'L12'),
              doc('koaStore', 'SRS-sitio-web-demo-KOA.md', { es: 'SRS, T3 (L335)', en: 'SRS, T3 (L335)' }, 'L335'),
            ],
          },
        ],
      },
      {
        heading: { es: 'Defensa contra automatización', en: 'Anti-automation defense' },
        controls: [
          {
            title: {
              es: 'Turnstile verificado en el servidor',
              en: 'Turnstile verified on the server',
            },
            why: {
              es: 'El servidor valida el token con Cloudflare antes de aceptar el envío, sin fiarse de lo que reporta el cliente.',
              en: 'The server validates the token with Cloudflare before accepting the submission, without trusting what the client reports.',
            },
            evidence: [
              code('koaLanding', 'src/pages/api/waitlist.ts', 'L80-L83'),
              code('koaLanding', 'src/lib/adapters/turnstile.ts', 'L9'),
            ],
          },
          {
            title: {
              es: 'Límite de solicitudes por IP, con la IP guardada como hash',
              en: 'Per-IP request limit, with the IP stored as a hash',
            },
            why: {
              es: 'El límite se comprueba antes de cualquier otra operación, y la IP se guarda con hash y pepper: sirve para contar intentos sin registrar quién visitó la página.',
              en: 'The limit is checked before any other operation, and the IP is stored hashed with a pepper: it counts attempts without logging who visited the page.',
            },
            evidence: [
              code('koaLanding', 'src/pages/api/waitlist.ts', 'L61-L76'),
              code('koaLanding', 'src/lib/domain/ip.ts', 'L6'),
            ],
          },
          {
            title: {
              es: 'Confirmación por correo',
              en: 'Email confirmation',
            },
            why: {
              es: 'Una dirección no cuenta como suscrita hasta que su dueño abre el enlace; el token se guarda como hash. Apuntar a un tercero no lo suscribe sin su confirmación.',
              en: 'An address does not count as subscribed until its owner opens the link; the token is stored as a hash. Signing up a third party does not subscribe them without their confirmation.',
            },
            evidence: [code('koaLanding', 'src/pages/confirmar.astro', 'L18-L20')],
          },
        ],
      },
    ],
    verification: [
      {
        text: {
          es: 'Tests de la lógica de negocio: el carrito ignora un precio y un subtotal inyectados.',
          en: 'Business logic tests: the cart ignores an injected price and subtotal.',
        },
        evidence: [
          code('koaStore', 'src/lib/cart.test.ts', 'L176'),
          code('koaStore', 'src/lib/cart.test.ts', 'L206'),
        ],
      },
      {
        text: {
          es: 'Tests e2e de los caminos de fallo: el sexto intento en 10 minutos desde la misma IP responde 429, y un envío con el honeypot lleno no se guarda.',
          en: 'E2E tests of the failure paths: the sixth attempt in 10 minutes from the same IP gets a 429, and a submission with the honeypot filled is not stored.',
        },
        evidence: [
          code('koaLanding', 'tests/e2e/waitlist-rate-limit.spec.ts', 'L14'),
          code('koaLanding', 'tests/e2e/waitlist-honeypot.spec.ts', 'L8'),
        ],
      },
      {
        text: {
          es: 'CI: CodeQL, audit-ci, gitleaks y Lighthouse CI en la landing; CodeQL, npm audit y gitleaks en la tienda. Registro de sqlmap contra el formulario de contacto de la tienda.',
          en: 'CI: CodeQL, audit-ci, gitleaks and Lighthouse CI on the landing page; CodeQL, npm audit and gitleaks on the store. sqlmap log against the store contact form.',
        },
        evidence: [
          code('koaLanding', '.github/workflows/codeql.yml'),
          code('koaLanding', '.github/workflows/ci.yml', 'L32-L33'),
          code('koaStore', '.github/workflows/ci.yml', 'L25-L59'),
          code('koaStore', 'docs/security-evidence/sqlmap-t5-contact-2026-07-29.log'),
        ],
      },
    ],
    role: {
      es: 'Solo: todos los commits de los dos repositorios (17 de la landing y 6 de la tienda), desde mi cuenta de portafolio.',
      en: 'Solo: every commit in both repositories (17 on the landing page and 6 on the store), from my portfolio account.',
    },
    links: [
      { label: { es: 'koa.elevaforge.com', en: 'koa.elevaforge.com' }, href: 'https://koa.elevaforge.com/' },
      {
        label: { es: 'store.koa.elevaforge.com', en: 'store.koa.elevaforge.com' },
        href: { es: 'https://store.koa.elevaforge.com/es', en: 'https://store.koa.elevaforge.com/en' },
      },
      { label: { es: 'Repositorio de la landing', en: 'Landing repository' }, href: REPO.koaLanding },
      { label: { es: 'Repositorio de la tienda', en: 'Store repository' }, href: REPO.koaStore },
      doc(
        'koaStore',
        'SRS-sitio-web-demo-KOA.md',
        { es: 'ADRs de la tienda (SRS §6.3)', en: 'Store ADRs (SRS §6.3)' },
        '63-decisiones-de-arquitectura-adrs'
      ),
    ],
    screenshot: {
      src: '/proyectos/koa-store.png',
      alt: {
        es: 'Tienda KOA con el titular "Seis productos. Ninguno de más." y el selector de idioma español e inglés.',
        en: 'KOA store with the headline "Seis productos. Ninguno de más." and the Spanish/English language switcher.',
      },
    },
  },
] as const

// ---------------------------------------------------------------------------
// "Cómo trabajo": el proceso en cuatro pasos (SRS v1.4)
// ---------------------------------------------------------------------------

export interface ProcessStep {
  id: string
  title: Localized
  text: Localized
  /** Dónde se ve este paso en los casos: enlaces a código o documentos. */
  evidence: readonly ExternalLink[]
}

export const workProcess = {
  heading: { es: 'Cómo trabajo', en: 'How I work' } satisfies Localized,
  intro: {
    es: 'Un control que no se puede verificar no cuenta. Por eso el proceso es el mismo en cada proyecto: entender los riesgos, decidir y documentar, implementar en la capa correcta y automatizar la verificación.',
    en: 'A control that cannot be verified does not count. That is why the process is the same on every project: understand the risks, decide and document, implement at the right layer and automate the checks.',
  } satisfies Localized,
  evidenceLabel: { es: 'Se ve en', en: 'Seen in' } satisfies Localized,
  steps: [
    {
      id: 'modelar',
      title: { es: 'Modelar amenazas', en: 'Model threats' },
      text: {
        es: 'Se listan los datos a proteger, por dónde viajan y quién podría abusar del sistema. Sale una lista de amenazas, cada una con el control que la responde.',
        en: 'List the data to protect, where it travels and who could abuse the system. The result is a list of threats, each with the control that answers it.',
      },
      evidence: [
        doc('tributary', 'docs/SRS-tributary.md', { es: 'Tributary, SRS §7', en: 'Tributary, SRS §7' }, '7-threat-model'),
        doc('carelink', 'docs/SRS.md', { es: 'CareLink, SRS §8.1', en: 'CareLink, SRS §8.1' }, '81-threat-model-stride-merged'),
      ],
    },
    {
      id: 'decidir',
      title: { es: 'Decidir y registrar en un ADR', en: 'Decide and record it in an ADR' },
      text: {
        es: 'Cada decisión importante se escribe: qué se eligió, por qué y qué se descartó. Así el razonamiento se puede revisar meses después.',
        en: 'Every important decision is written down: what was chosen, why and what was discarded. That way the reasoning can be reviewed months later.',
      },
      evidence: [
        code('tributary', 'docs/adr/README.md'),
        tree('carelink', 'docs/adr', { es: 'CareLink, docs/adr', en: 'CareLink, docs/adr' }),
      ],
    },
    {
      id: 'implementar',
      title: { es: 'Implementar', en: 'Implement' },
      text: {
        es: 'Cada control va en la capa donde no se puede esquivar. Una regla que solo vive en la interfaz se salta con una petición directa; en la base de datos, no.',
        en: 'Each control goes at the layer where it cannot be bypassed. A rule that only lives in the interface is skipped with a direct request; in the database, it is not.',
      },
      evidence: [
        code('carelink', 'services/identity-service/src/main/resources/db/tenant/tenant_template.sql', 'L127-L140'),
        code('koaStore', 'src/lib/cart.ts', 'L145-L160'),
      ],
    },
    {
      id: 'bloquear',
      title: { es: 'Bloquear en CI', en: 'Block in CI' },
      text: {
        es: 'Cada cambio pasa por análisis de código, revisión de dependencias y búsqueda de secretos. Si algo falla, el cambio no se integra.',
        en: 'Every change goes through code analysis, dependency review and secret scanning. If anything fails, the change is not merged.',
      },
      evidence: [
        code('tributary', '.github/workflows/ci.yml', 'L17-L90'),
        code('koaLanding', '.github/workflows/ci.yml', 'L32-L33'),
        code('portfolio', '.github/workflows/ci.yml', 'L41-L85'),
      ],
    },
  ] satisfies readonly ProcessStep[],
  /**
   * Captura de un gate bloqueando un despliegue. `null` mientras no exista: la
   * sección no muestra ningún hueco vacío (la tarea está en tasks/todo.md).
   */
  gateScreenshot: null as ProjectImage | null,
} as const

// ---------------------------------------------------------------------------
// RF-107 — Habilidades
// ---------------------------------------------------------------------------

export const skills = {
  heading: { es: 'Habilidades', en: 'Skills' } satisfies Localized,
  intro: {
    es: 'Agrupadas como en el CV, con seguridad primero. Cada una aparece en algún caso o en la experiencia.',
    en: 'Grouped as in the CV, security first. Each one appears in a case or in my experience.',
  } satisfies Localized,
  groups: [
    {
      label: { es: 'Seguridad', en: 'Security' },
      items: {
        es: [
          'Modelado de amenazas',
          'OWASP Top 10',
          'RBAC',
          'Row Level Security',
          'JWT (RS256)',
          'Criptografía aplicada (AES-256-GCM)',
          'Gestión de secretos',
          'OWASP ASVS',
          'SAST (CodeQL, Semgrep, bandit)',
          'SCA (audit-ci, npm audit, Trivy, pip-audit)',
          'DAST (OWASP ZAP, sqlmap)',
          'WAF (ModSecurity, OWASP CRS)',
          'Escaneo de secretos (gitleaks)',
          'Seguridad de redes',
        ],
        en: [
          'Threat modeling',
          'OWASP Top 10',
          'RBAC',
          'Row Level Security',
          'JWT (RS256)',
          'Applied cryptography (AES-256-GCM)',
          'Secrets management',
          'OWASP ASVS',
          'SAST (CodeQL, Semgrep, bandit)',
          'SCA (audit-ci, npm audit, Trivy, pip-audit)',
          'DAST (OWASP ZAP, sqlmap)',
          'WAF (ModSecurity, OWASP CRS)',
          'Secret scanning (gitleaks)',
          'Network security',
        ],
      },
    },
    {
      label: { es: 'Arquitectura', en: 'Architecture' },
      items: {
        es: [
          'Aislamiento multi-tenant',
          'ADRs',
          'Arquitectura hexagonal',
          'Separación por capas',
          'Diseño de APIs REST',
          'Modelado de datos',
          'Diseño de sistemas escalables',
        ],
        en: [
          'Multi-tenant isolation',
          'ADRs',
          'Hexagonal architecture',
          'Layered separation',
          'REST API design',
          'Data modeling',
          'Scalable system design',
        ],
      },
    },
    {
      label: { es: 'Backend', en: 'Backend' },
      items: {
        es: ['Java', 'Spring Boot', 'Python', 'Django', 'Django REST Framework', 'TypeScript'],
        en: ['Java', 'Spring Boot', 'Python', 'Django', 'Django REST Framework', 'TypeScript'],
      },
    },
    {
      label: { es: 'Frontend', en: 'Frontend' },
      items: {
        es: ['React', 'Next.js', 'Angular', 'Vue.js', 'Astro', 'JavaScript', 'Tailwind CSS', 'HTML5', 'CSS3'],
        en: ['React', 'Next.js', 'Angular', 'Vue.js', 'Astro', 'JavaScript', 'Tailwind CSS', 'HTML5', 'CSS3'],
      },
    },
    {
      label: { es: 'Cloud y DevOps', en: 'Cloud and DevOps' },
      items: {
        es: ['Docker', 'GitHub Actions (CI/CD)', 'Cloudflare Workers', 'Apache', 'AWS (EC2, S3)', 'Vercel', 'Git'],
        en: ['Docker', 'GitHub Actions (CI/CD)', 'Cloudflare Workers', 'Apache', 'AWS (EC2, S3)', 'Vercel', 'Git'],
      },
    },
    {
      label: { es: 'Bases de datos', en: 'Databases' },
      items: {
        es: ['PostgreSQL', 'MySQL', 'MongoDB', 'Migraciones versionadas (Flyway)'],
        en: ['PostgreSQL', 'MySQL', 'MongoDB', 'Versioned migrations (Flyway)'],
      },
    },
  ] satisfies readonly SkillGroup[],
} as const

// ---------------------------------------------------------------------------
// Formación y certificaciones
// ---------------------------------------------------------------------------

/** Certificado, curso o idioma, con su enlace de verificación si existe. */
export interface Credential {
  label: Localized
  href?: string
}

export interface EducationEntry {
  id: string
  title: Localized
  organization: string
  location: Localized
  period: Localized
  highlights: LocalizedList
}

export const education = {
  heading: { es: 'Formación y certificaciones', en: 'Education and certifications' } satisfies Localized,
  entries: [
    {
      id: 'especializacion',
      title: {
        es: 'Especialización en Seguridad de la Información',
        en: 'Postgraduate Specialization in Information Security',
      },
      organization: 'Politécnico Grancolombiano',
      location: { es: 'Colombia', en: 'Colombia' },
      period: { es: 'Ene 2026 a la actualidad', en: 'Jan 2026 to present' },
      highlights: {
        es: [
          'En curso, finalización estimada a inicios de 2027.',
          'Proyecto SEG: lideré el diseño y la construcción de un sistema JML (ingreso, cambios y retiro de personal) con arquitectura hexagonal detrás de un WAF, auditado contra ASVS nivel 2.',
        ],
        en: [
          'In progress, estimated completion in early 2027.',
          'SEG project: led the design and build of a JML (joiner, mover, leaver) system with hexagonal architecture behind a WAF, audited against ASVS level 2.',
        ],
      },
    },
    {
      id: 'universidad',
      title: { es: 'Ingeniería de Software', en: 'Software Engineering' },
      organization: 'Universidad Cooperativa de Colombia',
      location: { es: 'Pasto, Colombia', en: 'Pasto, Colombia' },
      period: { es: 'Feb 2022 a Dic 2025', en: 'Feb 2022 to Dec 2025' },
      highlights: {
        es: [
          'Proyecto de grado: API REST con apoyo de IA, autenticación JWT y gestión segura de secretos.',
          'Cursos relevantes: Arquitectura de Software, Sistemas Distribuidos, Seguridad Informática, Sistemas de Inteligencia Artificial.',
        ],
        en: [
          'Final degree project: AI-assisted REST API with JWT authentication and secure secrets management.',
          'Relevant coursework: Software Architecture, Distributed Systems, Computer Security, Artificial Intelligence Systems.',
        ],
      },
    },
  ] satisfies readonly EducationEntry[],
  certificationsHeading: { es: 'Certificaciones y cursos', en: 'Certifications and courses' } satisfies Localized,
  /**
   * Todos los certificados y cursos del dueño (2026-12-03), con las fechas del
   * propio certificado y su enlace de verificación cuando lo tiene.
   */
  certifications: [
    {
      label: { es: 'Ciberseguridad, 50 horas, MinTIC y Universidad Distrital (Jul 2024)', en: 'Cybersecurity, 50 hours, MinTIC and Universidad Distrital (Jul 2024)' },
      href: 'https://idexud.udistrital.edu.co/generacionTic/admin/tool/certificate/index.php?code=9943414285LC',
    },
    {
      label: { es: 'Network Security, Cisco, Coursera (Dic 2024)', en: 'Network Security, Cisco, Coursera (Dec 2024)' },
      href: 'https://www.coursera.org/account/accomplishments/verify/VYQPYKZT577H',
    },
    {
      label: { es: 'Guardianes de la Red: Dominando la Seguridad Digital, insignia de Coursera (Nov 2024)', en: 'Guardianes de la Red: Dominando la Seguridad Digital, Coursera badge (Nov 2024)' },
      href: 'https://www.credly.com/badges/41e9fd5b-a7ee-4d91-b1ee-053c8440c3ac',
    },
    {
      label: { es: 'Ciberseguridad y Hacking Ético, curso de 6 horas, BIG school (Abr 2026)', en: 'Cybersecurity and Ethical Hacking, 6-hour course, BIG school (Apr 2026)' },
    },
    {
      label: { es: 'Building Scalable Systems, insignia de IBM (Feb 2025)', en: 'Building Scalable Systems, IBM badge (Feb 2025)' },
      href: 'https://www.credly.com/badges/1e376371-5a34-4774-b768-ea070e452446',
    },
    {
      label: { es: 'Introduction to Back-End Development, Meta, Coursera (Feb 2025)', en: 'Introduction to Back-End Development, Meta, Coursera (Feb 2025)' },
      href: 'https://www.coursera.org/account/accomplishments/verify/58AAPLCD8EFA',
    },
    {
      label: { es: 'Introduction to Agile Development and Scrum, IBM, Coursera (Ene 2025)', en: 'Introduction to Agile Development and Scrum, IBM, Coursera (Jan 2025)' },
      href: 'https://www.coursera.org/account/accomplishments/verify/995A9SWIP4YC',
    },
    {
      label: { es: 'Developing Interpersonal Skills, IBM, Coursera (Dic 2024)', en: 'Developing Interpersonal Skills, IBM, Coursera (Dec 2024)' },
      href: 'https://www.coursera.org/account/accomplishments/verify/4AAVNZB3EOAY',
    },
    {
      label: { es: 'Desarrolla tus habilidades de productividad con IA generativa, itinerario de 4 horas, Microsoft y LinkedIn (Feb 2025)', en: 'Build your generative AI productivity skills, 4-hour learning path, Microsoft and LinkedIn (Feb 2025)' },
      href: 'https://www.linkedin.com/learning/certificates/643e99dae81621c4cd8a2565b938bd2086895df963fb078610d9bf877ce7f545',
    },
    {
      label: { es: 'Excel y Copilot: Análisis de datos asistido por IA, LinkedIn Learning (Feb 2025)', en: 'Excel and Copilot: AI-assisted data analysis, LinkedIn Learning (Feb 2025)' },
      href: 'https://www.linkedin.com/learning/certificates/96ad10d414c7941500fc6f1a77ce7f9303f1916df0e4719da5c8d084058d6efb',
    },
    {
      label: { es: 'Copilot en PowerPoint: crea presentaciones impactantes con inteligencia artificial, LinkedIn Learning (Feb 2025)', en: 'Copilot in PowerPoint: create impactful presentations with AI, LinkedIn Learning (Feb 2025)' },
      href: 'https://www.linkedin.com/learning/certificates/920701956458fb1242cc20946213881fbce29db6340a8b3c42ebf3d09991b936',
    },
    {
      label: { es: 'Prompt Engineering: Aprende a hablar con una inteligencia artificial generativa, LinkedIn Learning (Feb 2025)', en: 'Prompt Engineering: learn to talk to a generative AI, LinkedIn Learning (Feb 2025)' },
      href: 'https://www.linkedin.com/learning/certificates/98caac1aa18abffdff7cf3f01e448543a1f9abc6062ce18b95cc30140ad6896b',
    },
    {
      label: { es: 'Inteligencia artificial generativa para profesionales creativos: Oportunidades, retos y ética, LinkedIn Learning (Feb 2025)', en: 'Generative AI for creative professionals: opportunities, challenges and ethics, LinkedIn Learning (Feb 2025)' },
      href: 'https://www.linkedin.com/learning/certificates/65cb5fa668060b2400d44e65f42f0f4e4a8facb986d10cab116cc921dcf16ca0',
    },
    {
      label: { es: 'Trucos de productividad con IA para reimaginar tu jornada laboral y tu carrera profesional, LinkedIn Learning (Feb 2025)', en: 'AI productivity tips to reimagine your workday and career, LinkedIn Learning (Feb 2025)' },
      href: 'https://www.linkedin.com/learning/certificates/4fd483245ef6a04c57b8cda74ede7abc6ab3a7ea466138eef5759e0a7d8ea254',
    },
  ] satisfies readonly Credential[],
  languagesHeading: { es: 'Idiomas', en: 'Languages' } satisfies Localized,
  languages: [
    {
      label: { es: 'Español: nativo', en: 'Spanish: native' },
    },
    {
      label: { es: 'Inglés: C1 (EF SET)', en: 'English: C1 (EF SET)' },
      href: 'https://cert.efset.org/coEds6',
    },
  ] satisfies readonly Credential[],
} as const

// ---------------------------------------------------------------------------
// RF-103 — CV
// ---------------------------------------------------------------------------

export const cv = {
  heading: { es: 'Descarga mi CV', en: 'Download my CV' } satisfies Localized,
  intro: {
    es: 'El mismo contenido de esta página, en PDF, para guardar o reenviar.',
    en: 'The same content as this page, as a PDF to save or forward.',
  } satisfies Localized,
  /** RF-103: los dos idiomas etiquetados de forma explícita, sin autodetección. */
  downloads: [
    {
      language: 'es',
      label: { es: 'CV en español (PDF)', en: 'CV in Spanish (PDF)' },
      href: '/cv/luis-ceron-cv-es.pdf',
      fileName: 'luis-ceron-cv-es.pdf',
    },
    {
      language: 'en',
      label: { es: 'CV en inglés (PDF)', en: 'CV in English (PDF)' },
      href: '/cv/luis-ceron-cv-en.pdf',
      fileName: 'luis-ceron-cv-en.pdf',
    },
  ] satisfies readonly CvDownload[],
} as const

// ---------------------------------------------------------------------------
// RF-104 — Contacto
// ---------------------------------------------------------------------------

export const contact = {
  heading: { es: 'Contacto', en: 'Contact' } satisfies Localized,
  intro: {
    es: 'Un mensaje por este formulario llega directamente al correo. El sitio no almacena ningún dato.',
    en: 'A message sent through this form goes straight to the inbox. The site stores no data.',
  } satisfies Localized,
  labels: {
    name: { es: 'Nombre', en: 'Name' } satisfies Localized,
    email: { es: 'Correo electrónico', en: 'Email' } satisfies Localized,
    message: { es: 'Mensaje', en: 'Message' } satisfies Localized,
    submit: { es: 'Enviar mensaje', en: 'Send message' } satisfies Localized,
    submitting: { es: 'Enviando…', en: 'Sending…' } satisfies Localized,
  },
  hints: {
    message: {
      es: 'Entre 10 y 5000 caracteres.',
      en: 'Between 10 and 5000 characters.',
    } satisfies Localized,
  },
  /**
   * Estados del widget antifraude. El primero explica por qué el botón está
   * deshabilitado: un botón inerte sin explicación se lee como una web rota.
   */
  captcha: {
    pending: {
      es: 'Verificando que no se trata de un robot. El botón se activará al completarse la comprobación.',
      en: 'Verifying that this is not a robot. The button will activate once the check completes.',
    } satisfies Localized,
    unavailable: {
      es: 'La verificación antifraude no está disponible en este momento, por lo que el formulario permanece deshabilitado. Mientras tanto, el contacto sigue abierto por GitHub.',
      en: 'The anti-fraud check is currently unavailable, so the form has been disabled. In the meantime, contact remains open through GitHub.',
    } satisfies Localized,
  },
  /**
   * T-103: todos los mensajes son texto estático. Nunca se devuelve a la página
   * nada de lo que el visitante haya escrito.
   */
  successMessage: {
    es: 'Mensaje enviado. La respuesta llegará al correo indicado.',
    en: 'Message sent. The reply will go to the address provided.',
  } satisfies Localized,
  /** Un código de error del servidor a un texto. El motivo técnico no se expone. */
  errors: {
    VALIDATION: {
      es: 'Hay campos por corregir: están marcados en el formulario.',
      en: 'Some fields need fixing: they are highlighted in the form.',
    },
    CAPTCHA: {
      es: 'No se pudo completar la verificación antifraude. Recargar la página suele resolverlo.',
      en: 'The anti-fraud check could not be completed. Reloading the page usually fixes it.',
    },
    RATE_LIMITED: {
      es: 'Se enviaron varios mensajes seguidos. El formulario vuelve a aceptar envíos en unos minutos.',
      en: 'Several messages were sent in quick succession. The form accepts messages again in a few minutes.',
    },
    SEND_FAILED: {
      es: 'No se pudo enviar el mensaje. Se puede intentar de nuevo o escribir directamente por GitHub.',
      en: 'The message could not be sent. It can be retried, or contact can go directly through GitHub.',
    },
  } satisfies Readonly<Record<string, Localized>>,
  /** Un código de validación a un texto. Nunca se repite lo que escribió el visitante. */
  fieldErrors: {
    REQUIRED: { es: 'Este campo es obligatorio.', en: 'This field is required.' },
    TOO_SHORT: { es: 'Es demasiado corto.', en: 'This is too short.' },
    TOO_LONG: { es: 'Es demasiado largo.', en: 'This is too long.' },
    INVALID_EMAIL: {
      es: 'No parece una dirección de correo válida.',
      en: 'This does not look like a valid email address.',
    },
    CONTROL_CHARS: {
      es: 'Contiene caracteres que no se admiten.',
      en: 'It contains characters that are not allowed.',
    },
  } satisfies Readonly<Record<string, Localized>>,
} as const

export const footer = {
  note: {
    es: 'Sitio propio, sin cookies de terceros ni analítica de seguimiento.',
    en: 'Independently operated site, with no third-party cookies and no tracking analytics.',
  } satisfies Localized,
  skipToContent: {
    es: 'Saltar al contenido',
    en: 'Skip to content',
  } satisfies Localized,
} as const

// ---------------------------------------------------------------------------
// Preguntas abiertas para el dueño (no se renderizan)
// ---------------------------------------------------------------------------

/**
 * Preguntas que el dueño pidió dejar como `[PENDIENTE]`. No se muestran en el
 * sitio: viven aquí para que `npm run check:pending` las liste y bloquee el
 * deploy hasta que se respondan. Las del 2026-11-19 ya están respondidas. Al responder una, se borra de
 * aquí y el dato confirmado va a su sitio (experiencia, caso o CV).
 */
export const ownerQuestions: readonly Pending[] = []

// ---------------------------------------------------------------------------
// Proyectos en preparación (portafolio v2): NO se renderizan
// ---------------------------------------------------------------------------

/**
 * Un proyecto que todavía no existe. Vive aquí para que el contenido y la
 * estructura estén listos, pero NINGÚN componente lo importa: regla 3, nada
 * sin evidencia. Cuando el repositorio exista y se pueda enlazar cada control,
 * se convierte en un `ProjectCase` (con su slug en CASE_SLUGS) y se borra de
 * aquí. Puede reemplazar a un destacado (máximo 3).
 */
export interface UpcomingProject {
  id: string
  name: string
  categories: readonly ProjectCategory[]
  summary: Localized
  /** Lo que tiene que demostrar antes de publicarse. */
  plan: LocalizedList
}

export const upcomingProjects: readonly UpcomingProject[] = [
  {
    id: 'appsec-pipeline',
    name: 'appsec-pipeline',
    categories: ['seguridad', 'pruebas'],
    summary: {
      es: 'Workflows reutilizables de GitHub Actions con SAST, SCA, escaneo de secretos, SBOM y firma de artefactos.',
      en: 'Reusable GitHub Actions workflows with SAST, SCA, secret scanning, SBOM and artifact signing.',
    },
    plan: {
      es: [
        'Cada gate probado contra un fixture vulnerable antes de confiar en su verde.',
        'Aplicado a ElevaForge, cuyo caso se actualiza al llegar (tarea en tasks/todo.md).',
      ],
      en: [
        'Every gate proven against a vulnerable fixture before trusting its green.',
        'Applied to ElevaForge, whose case is updated when it lands (task in tasks/todo.md).',
      ],
    },
  },
  {
    id: 'authz-matrix',
    name: 'authz-matrix',
    categories: ['seguridad', 'pruebas'],
    summary: {
      es: 'Herramienta en Python que prueba la matriz de autorización de una API, rol por rol y acción por acción.',
      en: 'Python tool that tests an API authorization matrix, role by role and action by action.',
    },
    plan: {
      es: ['La matriz se declara como datos y cada celda genera su prueba.'],
      en: ['The matrix is declared as data and every cell generates its test.'],
    },
  },
  {
    id: 'nube-segura-aws',
    name: 'Nube segura en AWS',
    categories: ['seguridad', 'desarrollo'],
    summary: {
      es: 'Infraestructura en Terraform con IAM de mínimo privilegio y políticas como código.',
      en: 'Terraform infrastructure with least-privilege IAM and policy as code.',
    },
    plan: {
      es: ['Las políticas se verifican en la CI antes de aplicar cualquier cambio.'],
      en: ['Policies are checked in CI before any change is applied.'],
    },
  },
  {
    id: 'labs',
    name: 'Labs y write-ups',
    categories: ['seguridad', 'pruebas'],
    summary: {
      es: 'Sección Labs con write-ups de laboratorios retirados o con divulgación permitida.',
      en: 'Labs section with write-ups of retired labs or labs that allow disclosure.',
    },
    plan: {
      es: ['Se publica sola en cuanto exista el primer write-up en `writeups`.'],
      en: ['It publishes itself as soon as the first write-up exists in `writeups`.'],
    },
  },
]

// ---------------------------------------------------------------------------
// Labs y write-ups (portafolio v2)
// ---------------------------------------------------------------------------

/**
 * Un write-up de un laboratorio.
 *
 * REGLA (no negociable): solo laboratorios RETIRADOS o cuya plataforma permita
 * la divulgación. Un write-up de una máquina activa o de un programa que lo
 * prohíba no entra, aunque esté terminado. `link` apunta al write-up propio o a
 * la página pública del lab, nunca a una solución de terceros.
 */
export interface Writeup {
  title: string
  platform: string
  /** Fecha del write-up, AAAA-MM-DD. */
  date: string
  /** Clase de vulnerabilidad (por ejemplo, IDOR, SSRF, deserialización insegura). */
  vulnClass: string
  link: string
  /** Qué aprendí, en una frase. */
  lesson: Localized
}

/** Vacío hasta que exista el primero: sin write-ups no hay sección ni ancla. */
export const writeups: readonly Writeup[] = []

export const labsSection = {
  heading: { es: 'Labs', en: 'Labs' } satisfies Localized,
  intro: {
    es: 'Laboratorios retirados o con divulgación permitida: qué clase de vulnerabilidad era y qué aprendí.',
    en: 'Retired labs or labs that allow disclosure: what class of vulnerability it was and what I learned.',
  } satisfies Localized,
  labels: {
    platform: { es: 'Plataforma', en: 'Platform' } satisfies Localized,
    vulnClass: { es: 'Clase', en: 'Class' } satisfies Localized,
    lesson: { es: 'Qué aprendí', en: 'What I learned' } satisfies Localized,
  },
  navItem: { label: { es: 'Labs', en: 'Labs' }, href: '#labs' } satisfies NavItem,
} as const

/**
 * Anclas de la navegación: las fijas más "Labs" solo cuando hay al menos un
 * write-up. Así nunca se enlaza a una sección vacía.
 */
export function navItems(): readonly NavItem[] {
  if (writeups.length === 0) return nav.items
  const i = nav.items.findIndex((item) => item.href === '#formacion')
  return [...nav.items.slice(0, i), labsSection.navItem, ...nav.items.slice(i)]
}
