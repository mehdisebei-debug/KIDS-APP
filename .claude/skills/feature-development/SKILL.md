---
name: feature-development
description: Méthode de développement d'une User Story - de la carte Ready à la Pull Request, en respectant les conventions du projet kids-app.
---

# Développement d'une feature

## Avant de coder

1. Lire l'issue **en entier**, y compris les commentaires.
2. Relire les sections utiles de `CLAUDE.md` (types, conventions, règles Supabase).
3. Repérer les composants/fichiers existants à réutiliser (`Grep` avant de créer).
4. `git checkout main && git pull` puis `git checkout -b feat/<num>-slug`.

## Tests Gherkin (avant le code)

Outillage : **Playwright + playwright-bdd** (`playwright.config.ts`).
- `tests/features/<num>-<slug>.feature` : le bloc Gherkin de l'issue, copié tel quel, avec le
  tag `@US-<num>` et un commentaire `# Critère N` au-dessus de chaque scénario.
- `tests/steps/*.steps.ts` : le code de chaque phrase. `common.steps.ts` contient les phrases
  génériques (ouvrir une page, toucher un lien, voir un texte, largeur d'écran…). Une step
  propre à une feature va dans `tests/steps/<domaine>.steps.ts`. Importer `Given`/`When`/`Then`
  depuis `./fixtures`.
- Sélecteurs : rôles et textes accessibles (`getByRole`, `getByText`), pas de classes CSS, sauf
  pour vérifier une couleur exigée par le critère (`toHaveCSS`).
- Les scénarios `@manuel` ne sont pas automatisés : laisser le scénario dans le `.feature`,
  la QA le vérifie à la main.

Commandes :
```bash
npm run test:e2e        # génère les tests depuis les .feature et les lance (serveur sur :3100)
npm run test:e2e:ui     # mode interactif pour déboguer
npx bddgen && npx playwright test --grep @US-<num>   # seulement l'US en cours
```
Le serveur de test tourne sur le port 3100 avec son propre dossier `.next-e2e` : il ne touche
pas au `npm run dev` du port 3000 (le port 3100 doit être libre, aucun serveur n'est réutilisé).

**Local ≠ CI** : en local, le serveur de test lit `.env.local` (token Mapbox, Supabase) ; en CI,
aucun secret n'est défini (carte « indisponible », pas de Supabase). Un scénario ne doit pas
dépendre de ces secrets. Pour rejouer les conditions de la CI en local :
```bash
rm -rf .next-e2e && NEXT_PUBLIC_MAPBOX_TOKEN= npm run test:e2e
```

Ordre : écrire le `.feature` et les steps → constater l'échec → implémenter → tout est vert.

## Pendant

- **Mobile-first** : classes Tailwind sans préfixe = mobile ; `md:`/`lg:` pour élargir.
- **Âges** : base en **mois**, UI en années — conversion aux frontières uniquement
  (helpers dans `lib/utils`).
- **Data** : états `loading`, `error`, `empty` obligatoires dans tout composant qui fetch.
- **Mapbox** : toujours `dynamic(() => import(...), { ssr: false })`.
- **Types** : pas de `any` ; réutiliser les types de `lib/types`.
- **Imports** : toujours complets dans le code proposé.
- Pas de nouvelle dépendance sans accord humain préalable.

## Commits

Conventional Commits, messages en français :
- `feat: ajoute le slider d'âge en mois (#12)`
- `fix: corrige la conversion années→mois du filtre (#12)`
- Commits petits et cohérents (un sujet par commit).

## Avant d'ouvrir la PR

```bash
npm run lint && npm run type-check && npm run build && npm run test:e2e
```
Les quatre doivent être verts (toute la suite, pas seulement l'US). Sinon, corriger avant de pousser.
⚠️ Si `npm run dev` tourne dans le dépôt, ne pas y lancer `npm run build` (cache `.next` partagé,
le serveur casse) : faire le build dans une worktree séparée (`git worktree add …`).

## La PR

```bash
gh pr create --base main --title "feat: <résumé>" --body "..."
```

Le corps contient obligatoirement :
- `Closes #<num>` (lie l'issue, la fermera au merge)
- Résumé de l'implémentation (3–5 lignes)
- La liste des critères d'acceptation avec, pour chacun, le scénario qui le prouve
  (`tests/features/<num>-<slug>.feature` → `Scénario: …`) ou `@manuel` et pourquoi
- Ce qui n'est PAS couvert, le cas échéant (et pourquoi)

## Handoff

Après ouverture de la PR : label `status: review`, carte en "In Review"
(commandes exactes dans `CLAUDE.md` § Workflow multi-agents).
