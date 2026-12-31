import { test as base, createBdd } from 'playwright-bdd'
import { FakeSupabase } from '../support/fake-supabase'

interface TestFixtures {
  supabase: FakeSupabase
}

interface WorkerFixtures {
  supabaseServer: FakeSupabase
}

// Point d'entrée des steps : toutes les phrases Gherkin s'appuient sur ces fonctions.
// `Given`, `When` et `Then` correspondent à « Étant donné », « Quand » et « Alors »
// (le mot-clé n'a pas d'importance pour la correspondance : seul le texte compte).
export const test = base.extend<TestFixtures, WorkerFixtures>({
  // Un faux Supabase pour toute la suite (un seul worker, voir playwright.config.ts)
  supabaseServer: [
    async ({}, use) => {
      const server = new FakeSupabase()
      await server.start()
      await use(server)
      await server.stop()
    },
    { scope: 'worker', auto: true },
  ],
  // Tables vidées avant chaque scénario : aucun test ne dépend d'un autre
  supabase: [
    async ({ supabaseServer }, use) => {
      supabaseServer.reset()
      await use(supabaseServer)
    },
    { auto: true },
  ],
})

export const { Given, When, Then } = createBdd(test)
