import { test, expect } from '@playwright/test'

test('should display a dog image on page load', async ({ page }) => {
  await page.goto('/')
  await page.waitForResponse('**/api/dogs/random')

  const image = page.locator('img[alt="Random dog"]')
  const src = await image.getAttribute('src')

  expect(src).toBeTruthy()
  expect(src).toMatch(/^https:\/\//)
})

test('should fetch and display a new dog image when button is clicked', async ({ page }) => {
  await page.goto('/')
  await page.waitForResponse((response) => response.url().includes('/api/dogs/random'))

  const button = page.getByRole('button', { name: /get another dog/i })
  await button.click()
  await page.waitForResponse((response) => response.url().includes('/api/dogs/random'))

  const image = page.locator('img.dog-image')
  const src = await image.getAttribute('src')

  expect(src).toBeTruthy()
  expect(src?.startsWith('https://')).toBe(true)
})

test('should display visible error element when API call is aborted', async ({ page }) => {
  await page.route('**/api/dogs/random', async (route) => {
    await route.abort()
  })

  await page.goto('/')

  const errorElement = page.locator('.error')
  await expect(errorElement).toBeVisible()
  await expect(errorElement).toContainText(/error/i)
})