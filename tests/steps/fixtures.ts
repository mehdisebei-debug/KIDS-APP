import { test as base, createBdd } from 'playwright-bdd'

// Point d'entrée des steps : toutes les phrases Gherkin s'appuient sur ces fonctions.
// `Given`, `When` et `Then` correspondent à « Étant donné », « Quand » et « Alors »
// (le mot-clé n'a pas d'importance pour la correspondance : seul le texte compte).
export const test = base

export const { Given, When, Then } = createBdd(test)
