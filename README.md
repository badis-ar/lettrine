# Lettrine

Jeu de mots en français : retrouver un mot caché en quelques essais, avec
des indices de couleur pour chaque lettre. Parties illimitées, longueur du mot
(4 à 10 lettres) et nombre d'essais (1 à 10) au choix.

Le jeu est un site 100 % statique, conçu d'abord pour iPhone, et installable
sur l'écran d'accueil (PWA). Il fonctionne hors ligne après la première visite.

**Jouer : <https://badis-ar.github.io/lettrine/>**

Sur iPhone : ouvrir l'adresse dans Safari, puis Partager › « Sur l'écran
d'accueil ». Le site est republié automatiquement (GitHub Actions) à chaque
push sur `main`, si les tests passent.

## Commandes

| Commande | Effet |
|---|---|
| `npm install` | Installe les dépendances (une fois) |
| `npm run dev` | Lance le jeu en local |
| `npm test` | Lance les tests |
| `npm run build` | Construit le site dans `dist/` |
| `npm run preview` | Sert la version construite (avec le mode hors ligne) |
| `npm run words` | Regénère les listes de mots depuis Lexique |
| `npm run icons` | Regénère les icônes PNG depuis `public/favicon.svg` |

## Listes de mots

Les listes de `src/words/` sont générées par `scripts/build-words.ts` à partir
de **Lexique 4.15** (<http://www.lexique.org>), base de données lexicales du
français contemporain de Boris New, Christophe Pallier et collaborateurs,
distribuée sous licence
[Creative Commons BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

> New, B., Pallier, C., Schalchli, G., Bourgin, J. & Gimenes, M. (2026).
> Lexique 4: a major upgrade of the « Lexique » French Lexical Database.
> *Behavior Research Methods*.
>
> New, B., Pallier, C., Brysbaert, M. & Ferrand, L. (2004). Lexique 2: A New
> French Lexical Database. *Behavior Research Methods, Instruments, &
> Computers*, 36(3), 516-524.

Modifications apportées : accents retirés (É → E, Ç → C, Œ → OE), mots avec
tiret, apostrophe, espace ou chiffre écartés, tri par longueur.

- **Essais acceptés** : toutes les formes de Lexique (pluriels, conjugaisons…).
- **Solutions** : formes de base (nom, adjectif, verbe à l'infinitif, adverbe)
  connues d'au moins 90 % des personnes interrogées et de fréquence d'au moins
  1 par million de mots, sauf les mots de `scripts/exclusions.txt`.

Les listes dérivées (`src/words/*.json`) sont, comme Lexique, sous licence
CC BY-SA 4.0.
