# language: fr
@US-35
Fonctionnalité: Afficher les vraies activités publiées
  En tant que parent d'un enfant de 0 à 6 ans qui cherche une sortie en Île-de-France
  Je veux voir dans l'app les vraies activités validées par l'équipe
  Afin de trouver des sorties qui existent réellement, et non des données d'exemple

  Contexte:
    Étant donné les activités publiées suivantes:
      | id                                   | name               | category | age_min | age_max | price_min | price_max | lat     | lng    |
      | 11111111-1111-4111-8111-111111111111 | [TEST] Parc Étoile | PARC     | 0       | 36      | 0         | 0         | 48.8566 | 2.3522 |
      | 22222222-2222-4222-8222-222222222222 | [TEST] Atelier Lune | ATELIER | 48      | 72      | 12.5      | 20        | 48.8049 | 2.1204 |

  # Critère 1
  Scénario: La liste affiche exactement les activités publiées
    Quand le parent ouvre la page "/liste"
    Alors il voit exactement les activités "[TEST] Parc Étoile, [TEST] Atelier Lune"
    Et le compteur affiche "2 activités en Île-de-France"
    Et il ne voit pas le texte "Jardin d'Acclimatation"

  # Critère 1 (accueil)
  Scénario: L'accueil met en avant les activités publiées
    Quand le parent ouvre la page "/"
    Alors il voit exactement les activités "[TEST] Parc Étoile, [TEST] Atelier Lune"
    Et il ne voit pas le texte "Éveil Musical Chez Mélodie"

  # Critère 2
  Scénario: Les filtres de catégorie et d'âge s'appliquent aux vraies données
    Étant donné le parent ouvre la page "/liste"
    Quand il filtre sur la catégorie "Parcs & loisirs"
    Et il filtre sur l'âge de 0 à 2 ans
    Alors il voit exactement les activités "[TEST] Parc Étoile"
    Et la dernière requête d'activités compare des âges de 0 à 24 mois

  # Critère 2 (l'âge seul suffit à écarter une activité)
  Scénario: Le filtre d'âge écarte une activité pour plus grands
    Étant donné le parent ouvre la page "/liste"
    Quand il filtre sur l'âge de 0 à 2 ans
    Alors il voit exactement les activités "[TEST] Parc Étoile"

  # Critère 2 (gratuité)
  Scénario: Le filtre « Gratuit uniquement » s'applique aux vraies données
    Étant donné le parent ouvre la page "/liste"
    Quand il coche "Gratuit uniquement"
    Alors il voit exactement les activités "[TEST] Parc Étoile"

  # Critère 2 (recherche, sans tenir compte des accents ni des majuscules)
  Scénario: La recherche s'applique aux vraies données
    Étant donné le parent ouvre la page "/liste"
    Quand il recherche "etoile"
    Alors il voit exactement les activités "[TEST] Parc Étoile"

  # Critère 3 — partie automatisée : la carte reçoit les activités publiées
  Scénario: La carte charge les activités publiées
    Quand le parent ouvre la page "/carte"
    Alors le compteur affiche "2 activités en Île-de-France"

  # Critère 3 — partie manuelle
  # manuel : les marqueurs exigent un token Mapbox, absent en CI (aucun secret).
  @manuel
  Scénario: Un marqueur au bon endroit pour chaque activité
    Quand le parent ouvre la page "/carte"
    Alors un marqueur "[TEST] Parc Étoile" est au centre de Paris
    Et un marqueur "[TEST] Atelier Lune" est à Versailles

  # Critère 4
  Scénario: La fiche détail lit la base
    Quand le parent ouvre la page "/activite/22222222-2222-4222-8222-222222222222"
    Alors il voit le texte "[TEST] Atelier Lune"
    Et il voit le texte "4 - 6 ans"
    Et il voit le texte "12,50 - 20 €"
    Et il ne voit pas le texte "avis"
    Et il ne voit pas le texte "Horaires"
    Et la page n'a pas de défilement horizontal

  # Critère 4
  Plan du Scénario: Identifiant inconnu ou mal formé
    Quand le parent ouvre la page "/activite/<id>"
    Alors il voit le texte "Activité introuvable"

    Exemples:
      | id                                   |
      | 99999999-9999-4999-8999-999999999999 |
      | 1                                    |

  # Critère 5
  Plan du Scénario: État vide orienté action
    Étant donné aucune activité n'est publiée
    Quand le parent ouvre la page "<page>"
    Alors il voit le texte "Aucune activité pour l'instant"
    Et il ne voit pas le texte "Impossible de charger"
    Quand il touche le lien "Voir les événements à venir"
    Alors l'adresse de la page est "/"

    Exemples:
      | page   |
      | /liste |
      | /carte |

  # Critère 5
  Scénario: Des filtres trop stricts invitent à les élargir
    Étant donné le parent ouvre la page "/liste"
    Quand il recherche "zzzz"
    Alors il voit le texte "Aucune activité trouvée"
    Et il voit le texte "Essaie d'élargir tes filtres"

  # Critère 5
  Plan du Scénario: Base indisponible
    Étant donné la table "activities" est indisponible
    Quand le parent ouvre la page "<page>"
    Alors il voit le texte "Impossible de charger"
    Et il ne voit pas le texte "panne simulée"
    Et il ne voit pas le texte "0 activité"

    Exemples:
      | page                                           |
      | /liste                                         |
      | /carte                                         |
      | /activite/11111111-1111-4111-8111-111111111111 |

  # Critère 5
  Scénario: Les événements de l'accueil restent visibles si les activités sont en panne
    Étant donné la table "activities" est indisponible
    Et un événement à venir "[TEST] Fête du quartier"
    Quand le parent ouvre la page "/"
    Alors il voit le texte "[TEST] Fête du quartier"
    Et il voit le texte "Impossible de charger les activités pour le moment."

  # Critère 6
  Scénario: Les brouillons restent invisibles
    Étant donné un brouillon à valider "[TEST] Brouillon secret"
    Quand le parent ouvre la page "/"
    Alors il voit le texte "[TEST] Parc Étoile"
    Et il ne voit pas le texte "[TEST] Brouillon secret"
    Quand le parent ouvre la page "/liste"
    Alors il voit exactement les activités "[TEST] Parc Étoile, [TEST] Atelier Lune"
    Quand le parent ouvre la page "/carte"
    Alors le compteur affiche "2 activités en Île-de-France"
    Quand le parent ouvre la page "/activite/33333333-3333-4333-8333-333333333333"
    Alors il voit le texte "Activité introuvable"
    Et seules les tables "activities, events" ont été lues, avec la clé publique
