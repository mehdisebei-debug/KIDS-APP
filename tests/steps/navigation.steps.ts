import { expect, type Page } from '@playwright/test'
import { Then } from './fixtures'

// Steps propres à la navigation en onglets (US #22).

// Barre de navigation visible à l'écran (BottomNav sur mobile, en-tête sur desktop)
function visibleNav(page: Page) {
  return page.getByRole('navigation', { name: 'Navigation principale' }).filter({ visible: true })
}

Then('la barre de navigation montre uniquement les onglets {string}', async ({ page }, list: string) => {
  const expected = list.split(',').map((label) => label.trim())
  const links = visibleNav(page).getByRole('link')
  // Autant de liens que d'onglets attendus…
  await expect(links).toHaveCount(expected.length)
  // …et chacun contient son libellé, dans l'ordre (l'emoji devant est ignoré)
  await expect(links).toContainText(expected)
})

Then("l'onglet {string} est l'onglet actif", async ({ page }, label: string) => {
  const tab = visibleNav(page).getByRole('link', { name: label })
  await expect(tab).toHaveAttribute('aria-current', 'page')
})

Then('le libellé de l\'onglet actif est en corail foncé', async ({ page }) => {
  const active = visibleNav(page).locator('[aria-current="page"]')
  // brand-ink = #C8331A
  await expect(active).toHaveCSS('color', 'rgb(200, 51, 26)')
})

Then('la barre de navigation basse est masquée', async ({ page }) => {
  await expect(page.locator('nav.fixed[aria-label="Navigation principale"]')).toBeHidden()
})

Then("l'onglet {string} mène à {string}", async ({ page }, label: string, href: string) => {
  await expect(visibleNav(page).getByRole('link', { name: label })).toHaveAttribute('href', href)
})

Then('le filtre de catégorie {string} est actif', async ({ page }, label: string) => {
  const chip = page.getByRole('button', { name: label })
  // Pastille active : fond brand-tint #FFF1ED
  await expect(chip).toHaveCSS('background-color', 'rgb(255, 241, 237)')
})
