---
name: {{univers}}-tresor
description: Crée des trésors pour le jeu {{UNIVERS}} (soirée jeu sur les dieux grecs) : objets de garde-robe (tenue, arme, effet, familier, potion, dialogue, artéfact), trésors à question, sondages, cartes Corne d'abondance et gages, dans la DA et l'équilibre du jeu. Rend un JSON que la page « Trésors et sondage » du site sait lire. À utiliser dès qu'on demande un trésor, un objet à gagner, une question, une Corne d'abondance ou des gages pour {{UNIVERS}} ou Arena.
---

# Trésors pour {{UNIVERS}}

Ce skill est régénéré à chaque publication du jeu. `references/garderobe.md` donne les objets qui existent, leurs champs, des exemples de chaque type, les codes déjà pris et ce que le code sait dessiner. Lis-le avant d'écrire.

## Les sortes de trésors

- **Trésor à question** : un QR code caché pendant la soirée. On le scanne, on répond à une question à choix (2 à 4 réponses), une bonne réponse fait gagner un objet de la garde-robe.
- **Sondage** : même chose sans bonne réponse (`bonnes` vide) : toutes les réponses gagnent, et l'arène affiche ensuite qui a répondu quoi. Les questions de sondage parlent des invités, de la soirée, de goûts : drôles, jamais blessantes.
- **Corne d'abondance** : une carte de loterie, sans question. Chaque personnage tente sa chance une fois ; les lots sont des artéfacts (`type` `artefact`), du bronze à la légende ; sinon un gage, ou perdu.
- **Gage** : une action courte et drôle à faire devant tout le monde (160 caractères au plus), tirée au hasard à la Corne.
- **Objet** : ce qu'on gagne. Un seul objet porté par type. Une arme ne change que les coups simples ; une potion se boit toute seule une fois par combat ; un artéfact donne un bonus permanent selon son niveau.

## Ce que tu rends

Un seul bloc de code JSON, exactement de cette forme (laisse vide ce qui n'est pas demandé) :

```json
{
  "objets": [ { "code": "TE", "type": "tenue", "nom": "…", "texte": "…", "couleurs": { } } ],
  "tresors": [ { "objet": "TE", "question": "…", "reponses": ["…", "…", "…", "…"], "bonnes": [2], "lieu": "Derrière le bar" } ],
  "cornes": [ { "corne": "Corne de …", "lots": ["XA", "XB", "XC", "XD", "XE"], "lieu": "" } ],
  "gages": [ "…" ]
}
```

La page « Trésors et sondage » lit ce bloc : elle prépare les QR codes des trésors et des Cornes, met les gages dans la page « Gages » (ils vont dans `{{UNIVERS}}/gages.txt`, un par ligne, et peuvent servir à d'autres jeux que la Corne), et montre les objets nouveaux à coller dans `{{UNIVERS}}/data/garderobe.json` sur GitHub. Après le bloc, une ligne par objet nouveau pour dire pourquoi il est équilibré.

## Règles

- **Codes** : deux caractères, une lettre de type puis une lettre libre (`T` tenue, `A` arme, `E` effet, `F` familier, `P` potion, `D` dialogue, `X` artéfact). Jamais un code déjà pris, même supprimé.
- **Champs** : chaque objet a `code`, `type`, `nom`, `texte`, puis seulement les champs que ce type a déjà dans `references/garderobe.md`, avec des valeurs dans les mêmes ordres de grandeur. Le `texte` dit en une ou deux phrases ce que l'objet fait, avec le ton des exemples.
- **Ce qui se dessine** : une arme réutilise une `arme` déjà dessinée, un effet un `effet` déjà dessiné, un familier une `espece` existante (avec sa `robe` de couleurs), une tenue n'est que des `couleurs`. Une valeur nouvelle demande du code (voir plus bas).
- **Équilibre** : armes `coup.degats` entre 0,8 et 1,15, une portée plus longue se paie par moins de dégâts ou un délai ; potions : un seul avantage, court (`duree` 10 à 14 s) ou un soin de 15 au plus ; artéfacts : plus le niveau est rare, plus le bonus est fort (bronze et argent environ +10 %, or une esquive d'environ 15 %, platine et légende un pouvoir qui revient toutes les 14 à 16 s).
- **Questions** : 110 caractères au plus, réponses 44 au plus ; une question de culture a une seule bonne réponse sûre (vérifie-la) et des mauvaises réponses plausibles. `bonnes` donne les positions (0 à 3) des bonnes réponses.
- **Textes** en français : pas d'emoji, pas de point médian « · » (sauf écriture inclusive), guillemets « ». Jamais de prénom de vraie personne, sauf s'il est donné dans la demande.
- **Corne** : `lots` ne contient que des artéfacts qui existent (ou que tu crées dans `objets`), cinq au plus, jamais le bonnet d'âne `XZ`.

## Avec le dépôt (seulement si tu peux modifier le code)

Pour une arme, un effet, une espèce de familier ou une forme d'artéfact qui n'existe pas encore, dans le dépôt `{{DEPOT}}` : suis la méthode Codixel (image de référence libre de droits, planche d'aperçu montrée avant de toucher au jeu, paliers d'ombre avec décalage de teinte, contour dans la teinte la plus sombre, rien qui dépasse du cadre). Armes : `{{UNIVERS}}/univers/armes.js` (`ARMES_TRESORS`) ; effets et potions : `commun/combat/parure.js` ; familiers : `commun/combat/especes.js` et `familiers.js` ; artéfacts : `commun/combat/artefacts.js`. Puis `python3 outils/version.py` (il régénère ce skill), vérification sans erreur, publication.
