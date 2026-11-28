import { defineConfig, devices } from '@playwright/test'
import { defineBddConfig } from 'playwright-bdd'

// Tests e2e écrits en Gherkin (fichiers .feature en français) et exécutés par Playwright.
// `bddgen` transforme chaque .feature en fichier de test dans `.features-gen/` (non versionné),
// en reliant chaque phrase Étant donné / Quand / Alors à sa « step » de `tests/steps/`.
const testDir = defineBddConfig({
  features: 'tests/features/**/*.feature',
  steps: 'tests/steps/**/*.ts',
  // Les scénarios @manuel (non automatisables, justifiés dans l'issue) sont vérifiés à la main
  // par la QA : ils restent dans les .feature pour la traçabilité mais ne sont pas exécutés.
  tags: 'not @manuel',
})

const PORT = 3100
const isCI = !!process.env.CI

export default defineConfig({
  testDir,
  fullyParallel: true,
  forbidOnly: isCI,
  // Pas de nouvel essai automatique : un test instable doit se voir et être corrigé.
  retries: 0,
  reporter: isCI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: 'fr-FR',
    trace: 'retain-on-failure',
  },
  // Mobile-first : le projet par défaut simule un téléphone de 375 px de large.
  // Un scénario peut changer la taille d'écran avec la step « l'écran fait <N> px de large ».
  projects: [
    {
      name: 'mobile',
      use: { ...devices['Desktop Chrome'], viewport: { width: 375, height: 812 } },
    },
  ],
  // Serveur Next dédié aux tests, sur le port 3100.
  // - En local : `next dev` dans `.next-e2e`, pour ne jamais toucher au serveur `npm run dev`
  //   (port 3000, dossier `.next`).
  // - En CI : `next start` sur le build de production fait par l'étape « Build » juste avant.
  webServer: {
    command: isCI ? `npx next start -p ${PORT}` : `npx next dev -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    env: { NEXT_DIST_DIR: isCI ? '.next' : '.next-e2e' },
    // Jamais de réutilisation : un serveur inconnu déjà sur le port 3100 ferait tester un autre
    // code. Si le port est pris, Playwright s'arrête avec une erreur explicite.
    reuseExistingServer: false,
    timeout: 180_000,
  },
})
