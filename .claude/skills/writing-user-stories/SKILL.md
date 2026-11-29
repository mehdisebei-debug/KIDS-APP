---
name: writing-user-stories
description: Méthode pour rédiger des User Stories INVEST avec critères d'acceptation Gherkin, adaptées à l'app enfants (0-6 ans, Île-de-France).
---

# Rédaction de User Stories

## Format de l'issue

**Titre** : verbe d'action court, préfixé `[US]`. Ex : `[US] Filtrer les activités par âge en mois`.

**Corps** (template) :

```markdown
## User Story
- **En tant que** <persona parent — ex : parent d'un enfant de 18 mois>
- **Je veux** <capacité>
- **Afin de** <bénéfice concret>

## Critères d'acceptation

```gherkin
# language: fr
@US-<num>
Fonctionnalité: <titre de l'US>

  # Critère 1
  Scénario: <titre court du critère 1>
    Étant donné le parent ouvre la page "/carte?categorie=PARC"
    Quand il touche l'onglet "Explorer"
    Alors l'adresse de la page est "/liste?categorie=PARC"

  # Critère 2
  Scénario: <titre court du critère 2>
    ...
```

## Notes techniques (optionnel)
<contraintes connues : composants concernés, RPC Supabase, etc.>
```

## Règles Gherkin

Les critères sont **exécutés** : le developer copie le bloc dans
`tests/features/<num>-<slug>.feature`, et Playwright (via playwright-bdd) le joue dans un vrai
navigateur, en CI à chaque PR. Le texte doit donc être exact.

- Mots-clés français exacts : `Fonctionnalité:`, `Contexte:`, `Scénario:`, `Plan du Scénario:`
  + `Exemples:`, `Étant donné`, `Quand`, `Alors`, `Et`, `Mais`. Première ligne : `# language: fr`.
- **Un `Scénario:` par critère**, précédé d'un commentaire `# Critère N`. Un critère qui se
  décline sur plusieurs pages ou valeurs → `Plan du Scénario:` + tableau `Exemples:`.
- **Réutiliser les phrases existantes** avant d'en inventer : `grep -h "Given\|When\|Then" tests/steps/*.ts`.
  Phrases génériques disponibles (`tests/steps/common.steps.ts`) :
  - `l'écran fait <N> px de large`
  - `le parent ouvre la page "<chemin>"`
  - `il touche le lien "<libellé exact>"` (lien de contenu) / `il touche l'onglet "<libellé>"` (barre d'onglets)
  - `l'adresse de la page est "<chemin?query>"`
  - `il voit le texte "<texte>"` / `il ne voit pas le texte "<texte>"` (une absence s'accompagne
    toujours d'une présence dans le même scénario, sinon une page en erreur passerait)
  - `la page n'a pas de défilement horizontal`
- Les valeurs variables (texte, chemin, libellé) sont **entre guillemets droits** `"…"`, les
  nombres sans guillemets : ce sont les paramètres des steps.
- Chaque « Alors » décrit un résultat **observable** (texte visible, URL, élément affiché ou
  masqué, couleur précise si le critère porte sur le design) — jamais un détail
  d'implémentation (« le state est mis à jour » est interdit).
- Données : s'appuyer sur des données stables (les données fictives actuelles, ou une donnée
  nommée dans la section « Notes techniques »). Pas de date relative ambiguë.
- Critère non automatisable (comparaison visuelle à la maquette, ressenti) : tag `@manuel` sur
  le scénario + commentaire `# manuel : <raison>`. À utiliser rarement. Ces scénarios ne sont pas
  exécutés ; la QA les vérifie à la main.
- Pas de dépendance aux secrets : la CI n'a ni token Mapbox ni Supabase. Un critère qui en dépend
  (carte affichée, données réelles) s'écrit sur ce qui reste observable sans eux, ou passe `@manuel`.
- 2 à 5 critères par US. Plus de 5 → découper l'US.
- Toujours inclure un critère pour l'état vide ou l'état d'erreur quand la feature fetch des données.
- Les âges s'expriment côté utilisateur en années/mois lisibles, mais préciser la conversion
  en mois quand le critère touche au filtrage (base = mois).

## Checklist INVEST (à cocher avant de passer en Ready)

- [ ] **I**ndependent — développable sans attendre une autre US
- [ ] **N**egotiable — décrit le besoin, pas la solution
- [ ] **V**aluable — bénéfice clair pour le parent
- [ ] **E**stimable — le dev peut estimer sans question majeure
- [ ] **S**mall — < 1–2 jours de dev solo à temps partiel, sinon découper
- [ ] **T**estable — chaque critère est un `Scénario:` Gherkin exécutable (ou `@manuel` justifié)

## Labels à poser

- `type: user-story` — toujours
- `area: age-filter` | `area: map` | `area: admin` — selon la zone touchée
- `priority: p1` (bloquant MVP) | `priority: p2` (important, pas bloquant)
- `status: ready` — seulement quand la checklist INVEST est cochée

## Priorités produit (pour arbitrer)

1. Filtrage d'âge précis en **mois** (0–72) — différenciateur n°1
2. Carte géolocalisée interactive
3. Expérience mobile-first irréprochable
