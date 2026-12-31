import { expect } from '@playwright/test'
import type { DataTable } from 'playwright-bdd'
import { FAKE_ANON_KEY } from '../support/fake-supabase'
import { Given, When, Then } from './fixtures'

// Steps propres aux activités publiées (US #35). Les données viennent du faux Supabase.

const NUMERIC_COLUMNS = ['age_min', 'age_max', 'price_min', 'price_max', 'lat', 'lng']

// Valeurs par défaut de la table `activities` (scripts/sql/create-activities-tables.sql) :
// tout ce qui est nullable vaut null, comme une fiche publiée avec le minimum obligatoire.
const ACTIVITY_DEFAULTS = {
  description: null,
  address: '1 rue du Test, 75001 Paris',
  city: null,
  postal_code: null,
  venue_name: null,
  opening_hours: {},
  date_start: null,
  date_end: null,
  tags: [],
  images: [],
  avg_rating: 0,
  reviews_count: 0,
  verified: false,
  source: 'manuel',
  source_url: null,
}

Given('les activités publiées suivantes:', async ({ supabase }, table: DataTable) => {
  supabase.tables.activities = table.hashes().map((cells, index) => ({
    ...ACTIVITY_DEFAULTS,
    created_at: `2026-12-0${index + 1}T10:00:00+00:00`,
    ...Object.fromEntries(
      Object.entries(cells).map(([column, value]) => [
        column,
        NUMERIC_COLUMNS.includes(column) ? Number(value) : value,
      ]),
    ),
  }))
})

Given("aucune activité n'est publiée", async ({ supabase }) => {
  supabase.tables.activities = []
})

Given('la table {string} est indisponible', async ({ supabase }, table: string) => {
  supabase.brokenTables.add(table)
})

Given('un événement à venir {string}', async ({ supabase }, name: string) => {
  const day = 24 * 60 * 60 * 1000
  supabase.tables.events.push({
    id: '44444444-4444-4444-8444-444444444444',
    name,
    description: null,
    image_url: null,
    address: null,
    city: 'Paris',
    postal_code: null,
    venue_name: null,
    date_start: new Date(Date.now() + day).toISOString(),
    date_end: new Date(Date.now() + 2 * day).toISOString(),
    age_min: 0,
    age_max: 72,
    price_min: 0,
    price_max: 0,
  })
})

Given('un brouillon à valider {string}', async ({ supabase }, name: string) => {
  supabase.tables.activities_drafts.push({
    ...ACTIVITY_DEFAULTS,
    id: '33333333-3333-4333-8333-333333333333',
    name,
    category: 'PARC',
    status: 'a_valider',
  })
})

When('il filtre sur la catégorie {string}', async ({ page }, label: string) => {
  await page.getByRole('button', { name: label }).click()
})

When("il filtre sur l'âge de {int} à {int} ans", async ({ page }, min: number, max: number) => {
  const selects = page.getByRole('combobox')
  await selects.nth(0).selectOption(String(min))
  await selects.nth(1).selectOption(String(max))
})

When('il coche {string}', async ({ page }, label: string) => {
  await page.getByRole('checkbox', { name: label }).check()
})

When('il recherche {string}', async ({ page }, text: string) => {
  await page.getByRole('searchbox').fill(text)
})

// Noms des cartes d'activité affichées, sans tenir compte de l'ordre
Then('il voit exactement les activités {string}', async ({ page }, list: string) => {
  const expected = list.split(',').map((name) => name.trim()).sort()
  const titles = page.locator('a[href^="/activite/"]').getByRole('heading', { level: 3 })
  await expect.poll(async () => (await titles.allTextContents()).sort()).toEqual(expected)
})

Then(
  "la dernière requête d'activités compare des âges de {int} à {int} mois",
  async ({ supabase }, min: number, max: number) => {
    const last = supabase.requests.filter((request) => request.table === 'activities').at(-1)
    // Chevauchement des tranches : l'activité finit après le début du filtre et commence avant sa fin
    expect(last?.params.get('age_max')).toBe(`gte.${min}`)
    expect(last?.params.get('age_min')).toBe(`lte.${max}`)
  },
)

Then(
  'seules les tables {string} ont été lues, avec la clé publique',
  async ({ supabase }, list: string) => {
    const allowed = list.split(',').map((name) => name.trim())
    expect(supabase.requests.length).toBeGreaterThan(0)
    for (const request of supabase.requests) {
      expect(allowed).toContain(request.table)
      expect(request.apiKey).toBe(FAKE_ANON_KEY)
    }
  },
)

// Texte EXACT : « 12 activités » ne doit pas passer pour « 2 activités »
Then('le compteur affiche {string}', async ({ page }, text: string) => {
  await expect(page.getByText(text, { exact: true })).toBeVisible()
})
