import { expect, test, type Page } from '@playwright/test'

import {
  CASE_NAMES,
  casesSection,
  categoryViews,
  cv,
  education,
  LOCALES,
  nav,
  pillars,
  resolved,
  projectCases,
  site,
  skills,
  timeline,
  upcomingProjects,
  workProcess,
  writeups,
  type Locale,
} from '@/content'

/**
 * Criterios de aceptación de RF-102/RF-111 (proyectos y filtros), RF-106 (perfil y
 * trayectoria), RF-107 (habilidades), RF-108 (navegación interna) y RF-109
 * (bilingüe).
 *
 * Se comprueba contra `src/content.ts` en vez de contra literales copiados
 * aquí: si el dueño edita el contenido, estos tests siguen midiendo lo que la
 * página realmente promete, no una copia que se quedó vieja.
 */

/** URL de la página en un idioma. El español es el idioma por defecto. */
function pageUrl(locale: Locale): string {
  return locale === 'es' ? '/' : `/?lang=${locale}`
}

async function gotoLocale(page: Page, locale: Locale) {
  await page.goto(pageUrl(locale))
}

test.describe('RF-108 — navegación interna', () => {
  test('cada elemento de la nav apunta a un ancla que existe', async ({ page }) => {
    await page.goto('/')

    for (const item of nav.items) {
      const target = item.href.replace('#', '')
      await expect(
        page.locator(`#${target}`),
        `la nav enlaza a #${target}, que debe existir en la página`
      ).toHaveCount(1)
    }
  })

  test('los destinos de sección son anclas, nunca rutas nuevas', async ({ page }) => {
    await page.goto('/')

    const hrefs = await page
      .getByRole('navigation')
      // La lista va plegada tras el botón de menú en móvil: se cuenta igual.
      .getByRole('list', { includeHidden: true })
      .first()
      .getByRole('link', { includeHidden: true })
      .evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''))

    expect(hrefs.length).toBe(nav.items.length)
    for (const href of hrefs) {
      expect(href, 'una sola página: la nav no puede llevar a otra ruta').toMatch(/^#/)
    }
  })

  test('la nav no tapa el salto al contenido cuando recibe el foco', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'mobile', 'navegación por teclado: viewport de escritorio')

    await page.goto('/')
    await page.keyboard.press('Tab')

    const skipLink = page.locator(':focus')
    await expect(skipLink).toHaveText(/Saltar al contenido/)
    await expect(skipLink).toBeVisible()
  })

  /*
   * Historia: la nav fue antes una barra con scroll horizontal, y en dos
   * vueltas distintas dejó "Contacto" y el selector de idioma fuera de
   * pantalla sin forma de llegar a ellos. Ahora por debajo de `xl` los
   * enlaces se pliegan tras un botón de menú y el selector de idioma queda
   * siempre en la barra. La promesa que se prueba es la misma: en un viewport
   * estrecho el último enlace y el selector de idioma se alcanzan y se pulsan.
   */
  test('en un viewport estrecho, el menú despliega todos los enlaces y el idioma sigue a la vista', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile', 'el menú plegado solo existe en móvil')

    await page.goto('/')

    const lastItem = nav.items[nav.items.length - 1]
    const lastLink = page.locator('nav ul a', { hasText: lastItem.label.es })
    const menuButton = page.getByRole('button', { name: 'Menú de secciones' })
    const enLink = page.locator('nav a[hreflang="en"]')

    await expect(enLink).toBeInViewport()
    await expect(lastLink).toBeHidden()

    await menuButton.click()
    await expect(menuButton).toHaveAttribute('aria-expanded', 'true')
    await expect(lastLink).toBeInViewport()

    // Elegir un destino cierra el panel y lleva a la sección.
    await lastLink.click()
    await expect(lastLink).toBeHidden()
    await expect(page).toHaveURL(new RegExp(`${lastItem.href}$`))

    await enLink.click()
    await expect(page).toHaveURL(/lang=en/)
  })

  test('Escape cierra el menú desplegado', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile', 'el menú plegado solo existe en móvil')

    await page.goto('/')
    const menuButton = page.getByRole('button', { name: 'Menú de secciones' })
    await menuButton.click()
    await page.keyboard.press('Escape')
    await expect(menuButton).toHaveAttribute('aria-expanded', 'false')
  })

  /*
   * Caso extremo: por debajo de ~200px (zoom de accesibilidad alto) el
   * selector de idioma llegó a quedar fuera de la barra. La marca se oculta a
   * ese ancho para que idioma y menú sigan cabiendo.
   */
  test('el selector de idioma sigue siendo alcanzable en un viewport extremadamente estrecho', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile', 'el caso extremo es específico de móvil')

    await page.setViewportSize({ width: 180, height: 700 })
    await page.goto('/')

    const enLink = page.locator('nav a[hreflang="en"]')
    await expect(enLink).toBeInViewport()
    await expect(page.getByRole('button', { name: 'Menú de secciones' })).toBeInViewport()
    await enLink.click()
    await expect(page).toHaveURL(/lang=en/)
  })
})

test.describe('RF-109 — bilingüe', () => {
  test('el atributo lang del documento coincide con el idioma renderizado', async ({
    page,
  }) => {
    for (const locale of LOCALES) {
      await gotoLocale(page, locale)
      await expect(
        page.locator('html'),
        `?lang=${locale} debe producir <html lang="${locale}">`
      ).toHaveAttribute('lang', locale)
    }
  })

  test('el lang correcto llega ya en la respuesta del servidor, sin ejecutar JS', async ({
    page,
  }) => {
    // Criterio explícito: el idioma se resuelve en servidor, no con un
    // intercambio en el cliente.
    const response = await page.request.get('/?lang=en')
    const html = await response.text()

    expect(html).toContain('lang="en"')
    // Y el contenido ya viene traducido en ese mismo HTML.
    expect(html).toContain('Full-Stack Software Engineer')
  })

  test('el contenido cambia realmente de idioma', async ({ page }) => {
    await gotoLocale(page, 'es')
    await expect(page.getByRole('heading', { name: 'WHOAMI (Qué hago)', exact: true })).toBeVisible()

    await gotoLocale(page, 'en')
    await expect(page.getByRole('heading', { name: 'WHOAMI (What I do)', exact: true })).toBeVisible()
  })

  test('el selector de idioma son enlaces, para que el idioma sea compartible', async ({
    page,
  }) => {
    await page.goto('/')

    const group = page.getByRole('group', { name: /Idioma|Language/ })
    const links = group.getByRole('link')
    await expect(links).toHaveCount(LOCALES.length)

    // Enlaces reales con href, no botones que dependan de JavaScript.
    const hrefs = await links.evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute('href') ?? '')
    )
    expect(hrefs).toContain('/')
    expect(hrefs).toContain('/?lang=en')
  })

  test('un idioma desconocido cae al español, nunca a una página en blanco', async ({
    page,
  }) => {
    const response = await page.goto('/?lang=zz')

    expect(response?.status()).toBe(200)
    await expect(page.locator('html')).toHaveAttribute('lang', 'es')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  })

  test('el idioma no introduce rutas nuevas: sigue siendo la misma página', async ({
    page,
  }) => {
    await gotoLocale(page, 'en')
    expect(new URL(page.url()).pathname).toBe('/')
  })

  /*
   * Este test existe por un fallo real que fue invisible hasta que se declaró
   * el origen en `site.url`. Con `metadataBase` puesto, Next resuelve las URLs
   * de metadatos y, cuando el pathname es "/" (aquí SIEMPRE lo es: una sola
   * página), devuelve el origen pelado y se come el `?lang=`. Resultado: los
   * dos idiomas declaraban la misma canónica y el mismo hreflang, que le dice
   * a un buscador justo lo contrario de lo que se pretende.
   *
   * Lo que se fija aquí no es la implementación sino la promesa: cada idioma
   * tiene SU URL, absoluta y distinta de la del otro. Si alguien vuelve a
   * añadir `metadataBase`, esto se pone rojo.
   */
  test('cada idioma declara su propia URL canónica, absoluta y distinta', async ({
    page,
  }) => {
    const origin = resolved(site.url)
    expect(origin, 'site.url debe estar resuelto para poder emitir URLs absolutas').toBeTruthy()

    const canonicals: Record<string, string> = {}

    for (const locale of LOCALES) {
      await gotoLocale(page, locale)

      const canonical = await page.locator('link[rel="canonical"]').getAttribute('href')
      expect(canonical, `falta la canónica en ${locale}`).toBeTruthy()
      expect(canonical!.startsWith(`${origin}`), `la canónica de ${locale} no es absoluta`).toBe(
        true
      )
      canonicals[locale] = canonical!

      // El hreflang de cada idioma apunta a la URL de ESE idioma.
      for (const other of LOCALES) {
        const alternate = await page
          .locator(`link[rel="alternate"][hreflang="${other}"]`)
          .getAttribute('href')
        expect(alternate, `falta el hreflang ${other} en la página ${locale}`).toBeTruthy()
        expect(alternate!.startsWith(`${origin}`)).toBe(true)
        if (other !== 'es') {
          expect(alternate, `el hreflang ${other} perdió el parámetro de idioma`).toContain(
            `lang=${other}`
          )
        }
      }
    }

    // Dos idiomas, dos URLs: si son iguales, el hreflang no dice nada.
    expect(new Set(Object.values(canonicals)).size).toBe(LOCALES.length)
    expect(canonicals.en).toContain('lang=en')
  })
})

test.describe('RF-102 / RF-111 — proyectos y filtros (portafolio v2)', () => {
  test('datos: destacados como máximo 3, rol en todos y como mucho 3 puntos abiertos', () => {
    const featured = projectCases.filter((item) => item.featured)
    expect(featured.length).toBeLessThanOrEqual(3)
    expect(featured.map((item) => item.slug)[0], 'SEG es el primer destacado').toBe('seg')
    for (const item of projectCases) {
      expect(item.categories.length, `${item.slug} sin categoría`).toBeGreaterThan(0)
      expect(item.role.es.length, `${item.slug} sin rol`).toBeGreaterThan(0)
      expect((item.openItems?.es ?? []).length, `${item.slug}: más de 3 puntos abiertos`).toBeLessThanOrEqual(3)
    }
  })

  test('el contador de la intro sale del número de proyectos', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('#casos')).toContainText(`${projectCases.length} proyectos.`)
    await page.goto('/?lang=en')
    await expect(page.locator('#casos')).toContainText(`${projectCases.length} projects.`)
  })

  test('sin JavaScript se ven todos los proyectos, con su contenido, y no hay filtros', async ({
    browser,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false })
    const page = await context.newPage()
    await page.goto('/')

    await expect(page.getByRole('group', { name: casesSection.filters.label.es })).toHaveCount(0)
    for (const item of projectCases) {
      const article = page.locator(`article[aria-labelledby="caso-${item.slug}"]`)
      await expect(article, `falta la tarjeta de ${CASE_NAMES[item.slug]}`).toBeVisible()
      await expect(article.getByRole('heading', { name: CASE_NAMES[item.slug] })).toBeVisible()
      await expect(article).toContainText(item.star.result.es)
      await expect(article.getByText(casesSection.labels.statuses[item.status].es).first()).toBeVisible()
      for (const category of item.categories) {
        await expect(
          article.getByRole('list', { name: casesSection.labels.categories.es })
        ).toContainText(casesSection.categoryLabels[category].es)
      }
      if (item.screenshot) {
        await expect(article.locator('img')).toHaveAttribute('alt', /\S/)
      }
      await expect(article.getByRole('link', { name: /Ver el caso completo/ })).toHaveAttribute(
        'href',
        `/casos/${item.slug}`
      )
    }
    await context.close()
  })

  test('con JavaScript, el filtro por defecto muestra solo los destacados', async ({ page }) => {
    await page.goto('/')
    const pressed = page.getByRole('button', { name: casesSection.filters.destacados.es })
    await expect(pressed).toHaveAttribute('aria-pressed', 'true')
    for (const item of projectCases) {
      const card = page.locator(`[data-project="${item.slug}"]`)
      if (item.featured) await expect(card).toBeVisible()
      else await expect(card).toBeHidden()
    }
    expect(new URL(page.url()).searchParams.has('categoria')).toBe(false)
  })

  test('los filtros cambian la lista y la URL, y la URL se puede compartir', async ({ page }) => {
    await page.goto('/?lang=en')
    await page.getByRole('button', { name: casesSection.filters.pruebas.en }).click()
    await expect(page.getByRole('button', { name: casesSection.filters.pruebas.en })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
    const url = new URL(page.url())
    expect(url.searchParams.get('categoria')).toBe('pruebas')
    expect(url.searchParams.get('lang'), 'el filtro conserva el idioma').toBe('en')
    for (const item of projectCases) {
      const card = page.locator(`[data-project="${item.slug}"]`)
      if (item.categories.includes('pruebas')) await expect(card).toBeVisible()
      else await expect(card).toBeHidden()
    }

    // Abrir la URL compartida aplica el filtro.
    await page.goto('/?categoria=desarrollo')
    for (const item of projectCases) {
      const card = page.locator(`[data-project="${item.slug}"]`)
      if (item.categories.includes('desarrollo')) await expect(card).toBeVisible()
      else await expect(card).toBeHidden()
    }
    // Las tarjetas que aparecen al filtrar terminan visibles (no se quedan
    // a mitad de la animación de entrada).
    await page.locator('[data-project="koa"]').scrollIntoViewIfNeeded()
    await expect
      .poll(async () =>
        page.locator('[data-project="koa"] .reveal').evaluate((node) => Number(getComputedStyle(node).opacity))
      )
      .toBeGreaterThan(0.9)
  })

  test('cada filtro muestra el texto de su categoría y no el de las otras', async ({ page }) => {
    for (const item of projectCases) {
      expect(Object.keys(categoryViews[item.slug]).sort()).toEqual([...item.categories].sort())
    }
    for (const category of ['seguridad', 'desarrollo', 'pruebas'] as const) {
      await page.goto(`/?categoria=${category}`)
      for (const item of projectCases.filter((p) => p.categories.includes(category))) {
        const card = page.locator(`[data-project="${item.slug}"]`)
        await expect(card.getByText(categoryViews[item.slug][category]!.text.es)).toBeVisible()
        await expect(card.getByText(item.star.result.es)).toBeHidden()
        await expect(card.locator('[data-view]:visible')).toHaveCount(1)
      }
    }
  })

  test('los filtros se manejan con teclado', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'mobile', 'navegación por teclado: viewport de escritorio')
    await page.goto('/')
    const seguridad = page.getByRole('button', { name: casesSection.filters.seguridad.es })
    await seguridad.focus()
    await page.keyboard.press('Enter')
    await expect(seguridad).toHaveAttribute('aria-pressed', 'true')
    await expect(page).toHaveURL(/categoria=seguridad/)
  })

  test('sin write-ups no hay sección Labs ni ancla en la navegación', async ({ page }) => {
    test.skip(writeups.length > 0, 'ya hay write-ups: la sección debe existir')
    await page.goto('/')
    await expect(page.locator('#labs')).toHaveCount(0)
    await expect(page.locator('nav a[href="#labs"]')).toHaveCount(0)
  })

  test('los proyectos en preparación no se renderizan', async ({ page }) => {
    await page.goto('/')
    const text = await page.locator('body').innerText()
    for (const upcoming of upcomingProjects) {
      expect(text, `${upcoming.id} aparece antes de existir`).not.toContain(upcoming.summary.es)
    }
  })

  test('ningún texto del sitio contiene los puntos privados que no se publican', async ({ page }) => {
    // Puntos 1, 2, 9, 10 y 12 de las notas privadas (decisión del dueño,
    // 2026-11-21): sistemas reales en producción u operación de un cliente.
    const forbidden = [
      /no tiene segundo factor/i,
      /un solo rol de administrador/i,
      /cuenta de windows compartida/i,
      /acceso remoto que hereda la sesi/i,
      /instrucciones para herramientas de IA/i,
      /CLAUDE\.md/,
      /PROMPT_EJECUCION/,
    ]
    const paths = ['/', '/?lang=en', ...projectCases.flatMap((item) => [`/casos/${item.slug}`, `/casos/${item.slug}?lang=en`])]
    for (const path of paths) {
      await page.goto(path)
      const text = await page.locator('body').innerText()
      for (const pattern of forbidden) {
        expect(text, `${path} contiene ${pattern}`).not.toMatch(pattern)
      }
    }
  })

  test('cada página de caso tiene un solo H1 y los bloques de la plantilla', async ({ page }) => {
    for (const item of projectCases) {
      const response = await page.goto(`/casos/${item.slug}`)
      expect(response?.status()).toBe(200)
      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(CASE_NAMES[item.slug])
      for (const label of [
        casesSection.labels.dataFlow.es,
        (item.threatsHeading ?? casesSection.labels.threats).es,
        casesSection.labels.controls.es,
        casesSection.labels.verification.es,
        // Un repo privado sin sitio público no tiene bloque de enlaces.
        ...(item.links.length > 0 ? [casesSection.labels.links.es] : []),
      ]) {
        await expect(page.getByRole('heading', { level: 2, name: label })).toBeVisible()
      }
    }
  })

  test('cada control enlaza a código en un commit fijo, o el caso declara repo privado', async ({ page }) => {
    for (const item of projectCases) {
      await page.goto(`/casos/${item.slug}`)
      if (item.privateRepo) {
        // Repo privado: ni un enlace a github.com en la página, y el aviso visible.
        await expect(page.getByText(casesSection.labels.privateRepo.es)).toBeVisible()
        expect(await page.locator('main a[href*="github.com/"]').count()).toBe(0)
        continue
      }
      const controls = page.locator('#controles').locator('xpath=..').locator('li:has(> h3), li:has(> h4)')
      const count = await controls.count()
      expect(count).toBeGreaterThan(0)
      for (let i = 0; i < count; i++) {
        const control = controls.nth(i)
        const links = control.locator('a[href]')
        const pending = control.getByRole('note')
        expect((await links.count()) + (await pending.count())).toBeGreaterThan(0)
        for (const href of await links.evaluateAll((all) => all.map((a) => a.getAttribute('href') ?? ''))) {
          // Permalink a un commit (40 hex), nunca a `main`.
          expect(href).toMatch(/^https:\/\/github\.com\/[^/]+\/[^/]+\/(blob|tree)\/[0-9a-f]{40}\//)
        }
      }
    }
  })

  test('un slug desconocido responde 404', async ({ page }) => {
    const response = await page.goto('/casos/no-existe')
    expect(response?.status()).toBe(404)
  })

  test('la página de caso conserva el idioma y declara canónica propia', async ({ page }) => {
    await page.goto('/casos/carelink?lang=en')
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(page.getByRole('heading', { level: 2, name: 'Main threats' })).toBeVisible()
    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href')
    expect(canonical).toMatch(/\/casos\/carelink\?lang=en$/)
  })

  test('KOA enlaza la tienda en su versión localizada y la landing sin localizar', async ({
    page,
  }) => {
    /*
     * Solo store.koa.elevaforge.com tiene versión en inglés (/en devuelve 200).
     * koa.elevaforge.com devuelve 404 en /en, así que su enlace NO se localiza.
     */
    await page.goto('/casos/koa?lang=en')
    await expect(page.getByRole('link', { name: /store\.koa\.elevaforge\.com/ })).toHaveAttribute(
      'href',
      'https://store.koa.elevaforge.com/en'
    )
    await expect(page.getByRole('link', { name: /^koa\.elevaforge\.com/ })).toHaveAttribute(
      'href',
      'https://koa.elevaforge.com/'
    )
  })

  test('las amenazas solo muestran STRIDE si el threat model del repo lo declara', async () => {
    // CareLink y ElevaForge no tienen categoría por amenaza en su repo.
    for (const slug of ['carelink', 'elevaforge'] as const) {
      const item = projectCases.find((candidate) => candidate.slug === slug)!
      expect(item.threats.every((threat) => !threat.stride)).toBe(true)
    }
  })
})

test.describe('Cómo trabajo', () => {
  test('cuatro pasos en orden, cada uno con evidencia enlazada', async ({ page }) => {
    await page.goto('/')
    const steps = page.locator('#proceso ol > li')
    await expect(steps).toHaveCount(workProcess.steps.length)
    for (const [index, step] of workProcess.steps.entries()) {
      await expect(steps.nth(index).getByRole('heading', { name: step.title.es })).toBeVisible()
      expect(await steps.nth(index).locator('a[href^="https://github.com/"]').count()).toBeGreaterThan(0)
    }
  })
})

test.describe('RF-106 / RF-107 — perfil, experiencia, habilidades y formación', () => {
  test('la experiencia lista todas las entradas del CV, en una lista ordenada', async ({
    page,
  }) => {
    await page.goto('/')

    const entries = page.locator('#experiencia ol > li')
    await expect(entries).toHaveCount(timeline.entries.length)

    // Cada entrada muestra su periodo: una cronología sin fechas no lo es.
    for (const entry of timeline.entries) {
      await expect(page.locator('#experiencia')).toContainText(entry.period.es)
      await expect(page.locator('#experiencia')).toContainText(entry.organization)
    }
  })

  test('Kennedy (tiempo completo) y freelance (tiempo parcial) van separados', async ({ page }) => {
    await page.goto('/')
    const experiencia = page.locator('#experiencia')
    await expect(experiencia).toContainText('Contratista de TI y Sistemas (tiempo completo)')
    await expect(experiencia).toContainText('Desarrollador de Software Full-Stack (tiempo parcial)')
    await expect(experiencia).toContainText('contrato por proyecto')
    await expect(experiencia).toContainText('equipo de 2')
    await expect(experiencia).not.toContainText('Voluntario')
    // La Alcaldía no afirma prevención de SQLi (dato confirmado por el dueño).
    await expect(experiencia.locator('ol > li', { hasText: 'Alcaldía de Pasto' })).not.toContainText('inyección SQL')
  })

  test('Seguridad es el primer grupo de habilidades y no hay afirmaciones retiradas', async ({ page }) => {
    await page.goto('/')
    expect(skills.groups[0].label.es).toBe('Seguridad')
    const habilidades = page.locator('#habilidades')
    for (const removed of ['Pruebas de penetración', 'C++', 'Dart', 'C#']) {
      await expect(habilidades).not.toContainText(removed)
    }
  })

  test('formación: estudios, todas las certificaciones y cursos, e idiomas', async ({ page }) => {
    await page.goto('/')
    const formacion = page.locator('#formacion')
    for (const entry of education.entries) {
      await expect(formacion).toContainText(entry.organization)
    }
    for (const item of [...education.certifications, ...education.languages]) {
      await expect(formacion).toContainText(item.label.es)
      const { href } = item as { href?: string }
      if (href) await expect(formacion.locator(`a[href="${href}"]`)).toHaveCount(1)
    }
  })

  test('las habilidades salen como chips agrupados, no como prosa', async ({ page }) => {
    await page.goto('/')

    for (const group of skills.groups) {
      await expect(
        page.locator('#habilidades').getByRole('heading', { name: group.label.es })
      ).toBeVisible()
    }

    const totalItems = skills.groups.reduce((sum, group) => sum + group.items.es.length, 0)
    const chips = page.locator('#habilidades ul li')
    expect(await chips.count()).toBeGreaterThanOrEqual(totalItems)
  })

  test('el perfil no contradice el CV: ubicación, especialización e inglés', async ({ page }) => {
    await page.goto('/')

    await expect(
      page.getByRole('region', { name: /Luis Alejandro Cerón Muñoz/ })
    ).toContainText('Pasto, Nariño, Colombia')
    const perfil = page.locator('#seguridad')
    await expect(perfil).toContainText('Especialización en Seguridad de la Información')
    await expect(perfil).toContainText('Inglés C1')
  })

  test('"Qué hago" tiene tres pilares y cada punto enlaza a un caso o a su pendiente', async ({
    page,
  }) => {
    await page.goto('/')

    const pillarsSection = page.locator('#seguridad')
    await expect(pillarsSection.getByRole('article')).toHaveCount(pillars.items.length)
    for (const pillar of pillars.items) {
      await expect(pillarsSection.getByRole('heading', { name: pillar.title.es })).toBeVisible()
    }
    const caseLinks = await pillarsSection
      .locator('a[href^="/casos/"]')
      .evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''))
    expect(caseLinks.length).toBeGreaterThan(0)
  })
})

test.describe('Animaciones', () => {
  /**
   * Estos tests existen por un bug real: la primera versión ocultaba todo por
   * CSS y dependía del observer para mostrarlo. Resultado: 9 de 10 bloques se
   * quedaban invisibles después de recorrer la página entera. Ver
   * tasks/lessons.md.
   */

  test('el contenido animado termina visible tras recorrer la página', async ({ page }) => {
    await page.goto('/')

    /*
     * `scroll-behavior: smooth` está activo en el sitio, así que un bucle de
     * `window.scrollTo` se interrumpe a sí mismo y la página nunca llega a
     * pasar de verdad por las secciones. Se desactiva durante la medición para
     * que el scroll sea instantáneo: si no, el test mide su propio artefacto
     * en vez del comportamiento real.
     */
    await page.addStyleTag({ content: 'html { scroll-behavior: auto !important; }' })

    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 300) {
        window.scrollTo(0, y)
        await new Promise((resolve) => requestAnimationFrame(() => resolve(null)))
      }
    })
    await page.waitForTimeout(900)

    const stuck = await page.locator('.reveal').evaluateAll((nodes) =>
      nodes
        // Las tarjetas ocultas por el filtro (display: none) no cuentan.
        .filter((node) => (node as HTMLElement).offsetParent !== null)
        .filter((node) => Number(getComputedStyle(node).opacity) < 0.9)
        .map((node) => node.textContent?.slice(0, 60) ?? '')
    )

    expect(stuck, 'ningún bloque puede quedarse invisible tras pasar por él').toEqual([])
  })

  test('sin scroll y sin animación, el contenido de abajo ya es legible', async ({ page }) => {
    /*
     * El caso del crawler, de Lighthouse y del JavaScript que no llega: nadie
     * hace scroll y aun así el contenido tiene que estar ahí. Se comprueba
     * sobre el HTML del servidor, sin ejecutar nada.
     */
    const response = await page.request.get('/')
    const html = await response.text()

    expect(html).not.toContain('data-reveal="hidden"')
    expect(html).toContain('Politécnico Grancolombiano')
    expect(html).toContain('Proyectos')
    // Sin JavaScript, el HTML del servidor trae todos los proyectos.
    for (const item of projectCases) expect(html).toContain(`data-project="${item.slug}"`)
    expect(html).toContain('Tributary')
  })

  test('con prefers-reduced-motion el contenido es visible desde el principio', async ({
    browser,
  }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' })
    const page = await context.newPage()
    await page.goto('/')

    const opacities = await page
      .locator('.reveal')
      .evaluateAll((nodes) => nodes.map((node) => Number(getComputedStyle(node).opacity)))

    expect(opacities.length).toBeGreaterThan(0)
    for (const opacity of opacities) {
      expect(opacity).toBe(1)
    }

    await context.close()
  })
})

test.describe('RF-103 — descarga del CV', () => {
  /**
   * El criterio de aceptación es literal: "ambos PDF abren/descargan sin un
   * enlace roto". Un href con buena pinta no es lo mismo que un archivo que
   * responde 200 con el tipo de contenido correcto. Generados con RenderCV a
   * partir de cv/luis-ceron-cv-es.yaml y cv/luis-ceron-cv-en.yaml.
   */
  test('ambos PDF del CV responden 200 con Content-Type de PDF', async ({ page, request }) => {
    for (const download of cv.downloads) {
      const response = await request.get(download.href)
      expect(response.status(), `${download.fileName} debe responder 200`).toBe(200)
      expect(response.headers()['content-type']).toContain('application/pdf')

      // Un PDF real pesa varias decenas de KB; un archivo vacío o un 404
      // disfrazado no lo haría.
      const body = await response.body()
      expect(body.byteLength, `${download.fileName} no puede estar vacío`).toBeGreaterThan(10_000)
      // Firma binaria %PDF: confirma que es un PDF de verdad, no HTML de error.
      expect(body.subarray(0, 4).toString('latin1')).toBe('%PDF')
    }

    // Y que el botón en la página apunta exactamente a esas rutas.
    await page.goto('/')
    for (const download of cv.downloads) {
      const link = page.getByRole('link', { name: download.label.es })
      await expect(link).toHaveAttribute('href', download.href)
    }
  })

  test('los nombres de archivo son descriptivos, no genéricos', async () => {
    for (const download of cv.downloads) {
      expect(download.fileName).toMatch(/^luis-ceron-cv-(es|en)\.pdf$/)
    }
  })
})
