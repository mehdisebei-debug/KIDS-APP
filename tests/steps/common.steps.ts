import { expect } from '@playwright/test'
import { Given, When, Then } from './fixtures'

// Steps génériques réutilisables par toutes les fonctionnalités.
// Avant d'écrire une nouvelle phrase dans un .feature, réutiliser celles-ci si possible.

Given("l'écran fait {int} px de large", async ({ page }, width: number) => {
  await page.setViewportSize({ width, height: 900 })
})

Given('le parent ouvre la page {string}', async ({ page }, path: string) => {
  // goto attend l'événement « load » (scripts de la page téléchargés et exécutés)
  await page.goto(path)
})

// Lien de contenu, sur son libellé EXACT (accessible). Pour la barre d'onglets, utiliser
// « il touche l'onglet "<libellé>" » : un lien de contenu peut porter le même mot.
When('il touche le lien {string}', async ({ page }, name: string) => {
  const link = page.getByRole('link', { name, exact: true }).filter({ visible: true })
  await expect(link).toHaveCount(1)
  await link.click()
})

Then("l'adresse de la page est {string}", async ({ page }, path: string) => {
  await expect(page).toHaveURL((url) => `${url.pathname}${url.search}` === path)
})

Then('il voit le texte {string}', async ({ page }, text: string) => {
  await expect(page.getByText(text, { exact: false }).filter({ visible: true }).first()).toBeVisible()
})

// Toujours combiner avec une assertion positive dans le même scénario : seule, une absence
// passerait aussi sur une page en erreur.
Then('il ne voit pas le texte {string}', async ({ page }, text: string) => {
  await expect(page.getByText(text, { exact: false }).filter({ visible: true })).toHaveCount(0)
})

Then("la page n'a pas de défilement horizontal", async ({ page }) => {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  expect(overflow).toBeLessThanOrEqual(0)
})
