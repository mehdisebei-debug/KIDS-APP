# language: fr
@US-22
Fonctionnalité: En-tête KidMap Paris et navigation en onglets
  En tant que parent qui consulte l'app sur son téléphone
  Je veux un en-tête « KidMap Paris » et une navigation en onglets Carte · Explorer
  Afin de passer d'un mode de découverte à l'autre d'un pouce, sans perdre mes filtres

  # Critère 1
  Scénario: Deux onglets visibles, l'actif en corail
    Étant donné l'écran fait 375 px de large
    Et le parent ouvre la page "/carte"
    Alors la barre de navigation est en bas de l'écran
    Et la barre de navigation montre uniquement les onglets "Carte, Explorer"
    Et l'onglet "Carte" est l'onglet actif
    Et l'onglet actif a son libellé en corail foncé et une pastille rosée
    Et il ne voit pas le texte "Favoris"
    Et il ne voit pas le texte "Profil"
    Et la page n'a pas de défilement horizontal

  # Critère 2
  Plan du Scénario: En-tête KidMap Paris sur chaque écran public
    Étant donné les activités publiées suivantes:
      | id                                   | name               | category | age_min | age_max | price_min | price_max | lat     | lng    |
      | 11111111-1111-4111-8111-111111111111 | [TEST] Parc Étoile | PARC     | 0       | 36      | 0         | 0         | 48.8566 | 2.3522 |
    Et le parent ouvre la page "<page>"
    Alors l'en-tête montre le logo, "KidMap Paris" et "Île-de-France"
    Et l'en-tête n'a ni cloche ni avatar

    Exemples:
      | page                                           |
      | /carte                                         |
      | /liste                                         |
      | /activite/11111111-1111-4111-8111-111111111111 |

  # Critère 3 (périmètre réduit : la query string suit le changement d'onglet)
  Scénario: De la Carte vers Explorer en gardant la catégorie
    Étant donné le parent ouvre la page "/carte?categorie=PARC"
    Quand il touche l'onglet "Explorer"
    Alors l'adresse de la page est "/liste?categorie=PARC"
    Et le filtre de catégorie "Parcs & loisirs" est actif

  Scénario: D'Explorer vers la Carte en gardant la catégorie
    Étant donné le parent ouvre la page "/liste?categorie=PARC"
    Quand il touche l'onglet "Carte"
    Alors l'adresse de la page est "/carte?categorie=PARC"

  # Critère 4
  Scénario: Navigation desktop dans l'en-tête
    Étant donné l'écran fait 1280 px de large
    Et le parent ouvre la page "/liste"
    Alors la barre de navigation est dans l'en-tête et la barre basse est masquée
    Et la barre de navigation montre uniquement les onglets "Carte, Explorer"
    Et l'onglet "Explorer" est l'onglet actif

  # Critère 5 — partie automatisée : l'espace admin n'a pas l'en-tête KidMap
  Scénario: L'espace admin n'affiche pas l'en-tête KidMap
    Étant donné le parent ouvre la page "/admin/login"
    Alors il voit le texte "Espace admin"
    Et il ne voit pas le texte "KidMap Paris"

  # Critère 5 — partie manuelle
  # manuel : « aucune trace d'indigo, de gris par défaut, d'emerald ou d'amber » porte sur toutes
  # les couleurs affichées de 4 écrans ; il se vérifie à l'œil (DevTools) et par le grep des
  # classes Tailwind fait en review. Le squelette et l'état d'erreur de la Carte dépendent du
  # token Mapbox et du réseau, non reproductibles de façon stable.
  @manuel
  Scénario: Plus aucune couleur provisoire sur les écrans publics
    Étant donné le parent ouvre la page "/carte"
    Alors aucune couleur indigo, gris par défaut, emerald ou amber n'est visible
    Et la carte en chargement affiche un squelette crème
