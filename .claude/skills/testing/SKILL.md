---
name: testing
description: Stratégie de test et procédure de validation QA des PR du projet kids-app - verdict QA GO ou NO-GO.
---

# Validation QA

## Outillage

Tests e2e en **Gherkin** : Playwright + playwright-bdd.
- `tests/features/<num>-<slug>.feature` : un `Scénario:` par critère d'acceptation (tag `@US-<num>`).
- `tests/steps/*.steps.ts` : le code des phrases.
- `npm run test:e2e` lance toute la suite dans Chromium (serveur dédié sur le port 3100,
  dossier `.next-e2e`) ; la CI la lance aussi sur chaque PR.

La validation QA repose sur :
1. Les checks : `npm run lint && npm run type-check && npm run build && npm run test:e2e` (tous verts)
   (si `npm run dev` tourne dans le dépôt, faire `npm run build` dans une worktree séparée).
2. La CI de la PR : `gh pr checks <num>` (tout vert, job `test` compris : il contient l'e2e).
3. La **traçabilité** : chaque critère de l'issue ↔ un scénario du `.feature`, même sens.
4. La **vérification manuelle documentée** uniquement pour les scénarios tagués `@manuel`.

Pas de seuil de couverture de code : la règle est **un scénario par critère**.

## Procédure

1. `gh pr checkout <num>` — se placer sur la branche.
2. Lancer les checks statiques ci-dessus.
3. Comparer l'issue et `tests/features/<num>-<slug>.feature` : chaque critère a son scénario,
   sans affaiblissement (assertion retirée, valeur changée, `@skip`). Un écart = ❌.
4. `npm run test:e2e` : tous les scénarios passent. Pour les scénarios `@manuel`, reproduire à
   la main le « Étant donné / Quand » et constater le « Alors ».
5. Vérifier les cas limites évidents : état vide, erreur réseau simulée, viewport mobile (375px).
6. Commenter l'**issue** avec le tableau de résultats :

```markdown
## Validation QA — PR #<num>
| Critère | Résultat | Preuve |
|---|---|---|
| 1. <titre> | ✅ | Scénario « <titre> » vert |
| 2. <titre> | ❌ | <écart constaté> |
Checks : lint ✅ · type-check ✅ · build ✅ · e2e ✅ (N scénarios) · CI ✅
```

## Verdict

- Tout ✅ → commenter `QA: GO` sur la PR, label `status: qa` retiré au merge,
  **attendre la validation humaine avant `gh pr merge <num> --squash`**.
- Au moins un ❌ → commenter `QA: NO-GO` avec le détail, label `status: in-progress`,
  carte "In Progress" — retour au developer.

## Après merge

1. Carte en "Deployed".
2. Vérifier le déploiement Vercel (URL de prod) : la feature est visible en production.
3. Si la prod casse : le signaler immédiatement à l'humain (pas de rollback automatique).
