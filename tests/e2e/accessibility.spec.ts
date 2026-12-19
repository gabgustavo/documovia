import { test, expect, type Page } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'

const axeSource = fs.readFileSync(
  path.resolve('node_modules/axe-core/axe.min.js'),
  'utf-8',
)

interface AxeViolation {
  id: string
  impact: string | null
  description: string
  nodes: { target: string[] }[]
}

interface AxeResults {
  violations: AxeViolation[]
}

async function runAxe(page: Page): Promise<AxeResults> {
  // `addInitScript` injects axe-core at the browser level, bypassing the CSP
  // that blocks inline scripts. The reload re-runs the init script so that
  // `window.axe` is available on the current page.
  await page.addInitScript({ content: axeSource })
  await page.reload()
  return page.evaluate(async () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (window as any).axe.run(document, {
      runOnly: {
        type: 'tag',
        values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
      },
    })
  })
}

function expectNoSeriousViolations(results: AxeResults): void {
  const serious = results.violations.filter(
    (v) => v.impact === 'serious' || v.impact === 'critical',
  )
  expect(serious.map((v) => `${v.id} (${v.impact}): ${v.description}`)).toEqual(
    [],
  )
}

test('login page has no serious accessibility violations', async ({ page }) => {
  await page.goto('/login')
  await expect(
    page.getByRole('heading', { name: 'Iniciar sesión' }),
  ).toBeVisible()
  expectNoSeriousViolations(await runAxe(page))
})

test('register page has no serious accessibility violations', async ({
  page,
}) => {
  await page.goto('/register')
  await expect(
    page.getByRole('heading', { name: 'Crear cuenta' }),
  ).toBeVisible()
  expectNoSeriousViolations(await runAxe(page))
})

test('home page has no serious accessibility violations', async ({ page }) => {
  await page.goto('/')
  await expect(
    page.getByRole('heading', { name: 'Documentos sin límites' }),
  ).toBeVisible()
  expectNoSeriousViolations(await runAxe(page))
})
