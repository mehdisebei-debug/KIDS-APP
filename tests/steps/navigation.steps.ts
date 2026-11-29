import { expect, type Page } from '@playwright/test'
import { When, Then } from './fixtures'

// Steps propres à l'en-tête et à la navigation en onglets (US #22).

const NAV_NAME = 'Navigation principale'

// Barre d'onglets visible à l'écran : BottomNav sur mobile, onglets de l'en-tête sur desktop
function visibleNav(page: Page) {
  return page.getByRole('navigation', { name: NAV_NAME }).filter({ visible: true })
}

// Place et visibilité de chaque barre d'onglets : [en-tête, barre basse] dans l'ordre du DOM
async function navStates(page: Page) {
  return page
    .locator(`nav[aria-label="${NAV_NAME}"]`)
    .evaluateAll((navs) =>
      navs.map((nav) => ({ inHeader: nav.closest('header') !== null, visible: nav.checkVisibility() })),
    )
}

When("il touche l'onglet {string}", async ({ page }, label: string) => {
  const tab = visibleNav(page).getByRole('link', { name: label })
  await expect(tab).toHaveCount(1)
  // Les pages statiques sont pré-rendues avec des onglets SANS query string, complétés une fois
  // le JavaScript chargé (WithQueryString) : on attend ce moment avant de cliquer.
  const search = new URL(page.url()).search
  if (search) {
    await expect.poll(async () => (await tab.getAttribute('href'))?.endsWith(search)).toBe(true)
  }
  await tab.click()
})

Then('la barre de navigation montre uniquement les onglets {string}', async ({ page }, list: string) => {
  const expected = list.split(',').map((label) => label.trim())
  await expect(visibleNav(page)).toHaveCount(1)
  const links = visibleNav(page).getByRole('link')
  // Autant de liens que d'onglets attendus, chacun avec son libellé, dans l'ordre
  // (toContainText ignore l'emoji placé devant le libellé)
  await expect(links).toHaveCount(expected.length)
  await expect(links).toContainText(expected)
})

Then("l'onglet {string} est l'onglet actif", async ({ page }, label: string) => {
  await expect(visibleNav(page).getByRole('link', { name: label })).toHaveAttribute('aria-current', 'page')
})

Then("l'onglet actif a son libellé en corail foncé et une pastille rosée", async ({ page }) => {
  const active = visibleNav(page).locator('[aria-current="page"]')
  await expect(active).toHaveCount(1)
  // Libellé brand-ink #C8331A
  await expect(active).toHaveCSS('color', 'rgb(200, 51, 26)')
  // Pastille brand-tint #FFF1ED derrière l'emoji (élément décoratif aria-hidden)
  await expect(active.locator('[aria-hidden="true"]')).toHaveCSS('background-color', 'rgb(255, 241, 237)')
})

Then('la barre de navigation est en bas de l\'écran', async ({ page }) => {
  expect(await navStates(page)).toEqual([
    { inHeader: true, visible: false },
    { inHeader: false, visible: true },
  ])
})

Then("la barre de navigation est dans l'en-tête et la barre basse est masquée", async ({ page }) => {
  expect(await navStates(page)).toEqual([
    { inHeader: true, visible: true },
    { inHeader: false, visible: false },
  ])
})

Then("l'en-tête montre le logo, {string} et {string}", async ({ page }, title: string, subtitle: string) => {
  const header = page.getByRole('banner')
  await expect(header.getByText(title, { exact: true })).toBeVisible()
  await expect(header.getByText(subtitle, { exact: true })).toBeVisible()
  // Pastille logo corail (brand #FF5533) avec l'emoji 🗺️, dans le lien d'accueil
  // (l'onglet Carte de l'en-tête desktop porte aussi 🗺️ : on ne le confond pas)
  const homeLink = header.getByRole('link', { name: title })
  const logo = homeLink.locator('[aria-hidden="true"]', { hasText: '🗺️' })
  await expect(logo).toBeVisible()
  await expect(logo).toHaveCSS('background-color', 'rgb(255, 85, 51)')
})

Then("l'en-tête n'a ni cloche ni avatar", async ({ page }) => {
  const header = page.getByRole('banner')
  await expect(header).toBeVisible()
  // Cloche et avatar seraient des boutons ou des images : aucun ne doit exister
  await expect(header.getByRole('button')).toHaveCount(0)
  await expect(header.getByRole('img')).toHaveCount(0)
  await expect(header.locator('img, svg')).toHaveCount(0)
})

Then('le filtre de catégorie {string} est actif', async ({ page }, label: string) => {
  // FilterBar n'expose pas encore aria-pressed (prévu avec la refonte d'Explorer, #23) :
  // la pastille active se reconnaît à son fond brand-tint #FFF1ED
  await expect(page.getByRole('button', { name: label })).toHaveCSS('background-color', 'rgb(255, 241, 237)')
})
