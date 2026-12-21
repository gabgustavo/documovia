import { test, expect, type APIRequestContext } from '@playwright/test'

const EMAIL = 'e2e@example.com'
// Must satisfy the strong password policy (letters, digits and a special char).
const PASSWORD = 'Correct-Horse-Battery1!'

async function signUp(
  request: APIRequestContext,
  email: string,
  password: string,
): Promise<void> {
  const response = await request.post('/api/auth/sign-up/email', {
    data: { name: 'E2E User', email, password },
  })
  expect(response.ok()).toBeTruthy()
}

test('register, create and open a document', async ({ page }) => {
  await page.goto('/register')
  await page.fill('#name', 'E2E User')
  await page.fill('#email', EMAIL)
  await page.fill('#password', PASSWORD)
  await page.fill('#confirm-password', PASSWORD)
  await page.click('button[type="submit"]')
  await page.waitForURL('/')

  await page.goto('/documents')
  await expect(page.getByRole('heading', { name: 'Documentos' })).toBeVisible()

  await page.click('button[data-action="create"]')
  await page.waitForURL(/\/documents\/[0-9a-f-]{36}/)
  await expect(page.locator('.ProseMirror')).toBeVisible()
})

test('login with an existing account', async ({ page, request }) => {
  await signUp(request, 'login@example.com', PASSWORD)

  await page.goto('/login')
  await page.fill('#email', 'login@example.com')
  await page.fill('#password', PASSWORD)
  await page.click('button[type="submit"]')
  await page.waitForURL('/')

  await page.goto('/documents')
  await expect(page.getByRole('heading', { name: 'Documentos' })).toBeVisible()
})

test('unauthenticated user is redirected to login', async ({ page }) => {
  await page.goto('/documents')
  await page.waitForURL(/\/login/)
  await expect(
    page.getByRole('heading', { name: 'Iniciar sesión' }),
  ).toBeVisible()
})
