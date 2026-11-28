import { expect } from '@playwright/test'
import { Given, When, Then } from './fixtures'

// Steps génériques réutilisables par toutes les fonctionnalités.
// Avant d'écrire une nouvelle phrase dans un .feature, réutiliser celles-ci si possible.

Given("l'écran fait {int} px de large", async ({ page }, width: number) => {
  await page.setViewportSize({ width, height: 900 })
})

Given('le parent ouvre la page {string}', async ({ page }, path: string) => {
  await page.goto(path)
  // Attend que le JavaScript ait pris la main (liens complétés côté navigateur, etc.)
  await page.waitForLoadState('networkidle')
})

When('il touche le lien {string}', async ({ page }, name: string) => {
  await page.getByRole('link', { name, exact: false }).filter({ visible: true }).first().click()
  await page.waitForLoadState('networkidle')
})

Then("l'adresse de la page est {string}", async ({ page }, path: string) => {
  await expect(page).toHaveURL((url) => `${url.pathname}${url.search}` === path)
})

Then('il voit le texte {string}', async ({ page }, text: string) => {
  await expect(page.getByText(text, { exact: false }).filter({ visible: true }).first()).toBeVisible()
})

Then("il ne voit pas le texte {string}", async ({ page }, text: string) => {
  await expect(page.getByText(text, { exact: false }).filter({ visible: true })).toHaveCount(0)
})

Then("la page n'a pas de défilement horizontal", async ({ page }) => {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  expect(overflow).toBeLessThanOrEqual(0)
})
