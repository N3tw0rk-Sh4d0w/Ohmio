# Guide utilisateur — Ohmio

Ce guide détaille **chaque entrée**, **chaque résultat**, les **cas d'utilisation** et le
fonctionnement d'**Ohmio**. Aucune connaissance avancée n'est nécessaire : les notions sont
expliquées au fur et à mesure.

## Sommaire

1. [À qui s'adresse Ohmio ?](#1-à-qui-sadresse-ohmio-)
2. [Prise en main de l'interface](#2-prise-en-main-de-linterface)
3. [Onglet « Trouver R1 / R2 »](#3-onglet--trouver-r1--r2-)
4. [Onglet « Calcul Vout »](#4-onglet--calcul-vout-)
5. [Fonctionnalités transverses](#5-fonctionnalités-transverses)
6. [Saisies acceptées](#6-saisies-acceptées)
7. [Messages d'erreur et validations](#7-messages-derreur-et-validations)
8. [Comprendre les calculs](#8-comprendre-les-calculs)
9. [Cas d'utilisation typiques](#9-cas-dutilisation-typiques)
10. [Limites et bonnes pratiques](#10-limites-et-bonnes-pratiques)
11. [Questions fréquentes](#11-questions-fréquentes)

## 1. À qui s'adresse Ohmio ?

À toute personne qui doit obtenir une tension plus basse à partir d'une tension d'entrée, avec
deux résistances :

- débutants en électronique qui utilisent Ohmio pour comprendre le choix des résistances et la
  signification des tolérances ;
- makers et étudiants (Arduino, ESP32, Raspberry Pi, capteurs, batteries) ;
- électroniciens confirmés qui veulent vérifier rapidement un pont diviseur, sa plage pire cas et
  sa dissipation.

Deux façons de travailler :

- **Synthèse inverse** (onglet **Trouver R1 / R2**) : « J'ai 5 V en entrée et je veux 3,3 V en
  sortie : quelles résistances normalisées choisir ? »
- **Calcul direct** (onglet **Calcul Vout**) : « J'ai 12 V, R1 = 10 kΩ et R2 = 4,7 kΩ : quelle
  tension de sortie, quelle dispersion et quelles puissances ? »

## 2. Prise en main de l'interface

À l'ouverture, Ohmio affiche sa **page d'accueil** (`/`) : elle présente l'utilité de
l'application, ses fonctions principales et une **démo interactive** branchée sur le vrai moteur
de calcul. Déplacez les curseurs R1, R2 et tolérance (± 0 à 10 %), changez la tension VCC ou
choisissez un préréglage (5 V → 3,3 V, 12 V → 3,3 V, 9 V → 3,3 V, 5 V → 2,5 V) : le schéma, Vout
en fraction exacte et la plage pire cas se mettent à jour instantanément. Le bouton **Ouvrir avec
ces valeurs** transfère la source, les résistances et la tolérance dans le calculateur (`/app`).

La langue par défaut est l'**anglais**. Au **tout premier lancement** (aucune langue enregistrée
sur l'appareil), Ohmio commence par un **écran d'accueil de langue** plein écran : l'anglais y est
présélectionné, les **14 langues** sont proposées en grille, et le bouton **Suivant** (Next en
anglais) doit être cliqué pour continuer. La préférence n'est enregistrée qu'à ce moment-là : si
vous rechargez la page avant de valider, l'écran de langue est de nouveau affiché. Une fois
validé, la page d'accueil s'affiche et l'écran de langue ne réapparaît plus aux visites suivantes.
Ce sas s'applique aussi à un accès direct à `/app` ou à un lien de partage `#s=…`. La langue reste
modifiable à tout moment par le bouton compact de la barre supérieure (carré à deux lettres),
disponible sur l'accueil comme dans le calculateur. Le bouton **Ouvrir le calculateur** mène à
`/app` ; un clic sur le logo **Ohmio** dans le calculateur ramène à l'accueil. Un lien de partage
`#s=…` ouvre directement le calculateur.

Dans le calculateur, la barre supérieure contient :

- **Trouver R1 / R2** : onglet principal de synthèse (ouverts par défaut).
- **Calcul Vout** : onglet de calcul détaillé d'un pont connu.
- **Précision** (sur grand écran) : nombre de chiffres significatifs affichés (4, 6, 8, 10 ou 12 ;
  défaut 6). Le choix est mémorisé localement.
- **?** : ouvre l'**aide pédagogique** (formules, définitions, notations).
- **Historique** (icône horloge) : liste des calculs enregistrés sur cet appareil, avec un badge
  indiquant leur nombre.
- **Partage** (icône maillons) : copie dans le presse-papiers un lien encodant toute la
  configuration active (onglet, saisies, tolérances, thème, langue, précision).
- **Langue** : le bouton à deux lettres de la barre supérieure (`FR`, `EN`, `ES`, `DE`, `PT`,
  `IT`, `ZH`, `JA`, `KO`, `RU`, `HI`, `FO`, `YO`, `MI`) ouvre un menu listant les **14 langues** disponibles en
  noms natifs. La sélection change toute l'interface : aides, erreurs, dates, nombres et
  exports. L'anglais est la langue par défaut ; le choix peut se faire dès l'écran d'accueil de
  langue du premier lancement ou dans ce menu, puis est mémorisé localement (`ohmio-locale`) et
  voyage dans le lien de partage.
- **Thème** (soleil / lune) : bascule entre thème clair et thème sombre. Le thème suit par défaut
  la préférence du système ; le choix manuel est mémorisé.

Les champs importants disposent d'un bouton **?** : survolez-le ou cliquez dessus pour afficher
une explication courte (rôle du champ, unité, plage attendue), sans alourdir l'écran.

Le pied de page rappelle que les calculs sont exacts, qu'Ohmio fonctionne hors-ligne et
qu'elle est installable.

## 3. Onglet « Trouver R1 / R2 »

Cet onglet cherche, parmi les valeurs normalisées de résistances, les paires **R1 / R2** qui
approchent le mieux une tension de sortie cible.

### 3.1 Entrées

| Entrée | Signification | Remarques |
| --- | --- | --- |
| **Tension d'entrée VCC** | Tension appliquée en haut du pont (entre VCC et GND). | En volts (symbole V). Strictement positive. Ex. : `5`, `3.7`, `12`. |
| **Tension de sortie cible** | Tension souhaitée au point milieu (entre R2 et GND). | En volts. Strictement positive et **strictement inférieure à VCC**. |
| **Série normalisée (norme CEI 60063)** | Famille de valeurs normalisées CEI 60063 dans laquelle chercher. | **E6** (6 valeurs/décade, ±20 % typique), **E12** (±10 %), **E24** (±5 %), **E48** (±2 %), **E96** (±1 %). Plus la série est fine, plus le choix est précis mais plus le nombre de paires testées augmente. |
| **Tolérance R1** | Tolérance constructeur de R1 en pourcentage. | Ex. `5` pour ±5 %, `1` pour ±1 %, `0` si idéale. Doit être dans `[0, 100 %[`. |
| **Tolérance R2** | Tolérance constructeur de R2 en pourcentage. | Même règles. Peut différer de celle de R1. |
| **Tolérance VCC** | Variation possible de la tension d'entrée en pourcentage. | Ex. `0` pour une alimentation idéale, `5` pour ±5 %. Doit être dans `[0, 100 %]`. |
| **Charge (optionnelle)** | Résistance de charge branchée **en parallèle sur R2**. | En ohms. Vide = à vide (charge infinie). Si renseignée, elle est prise en compte dans Vout et les calculs de la paire. |
| **R totale min (R1 + R2)** | Impédance totale minimale acceptée. | En ohms. Vide = pas de limite basse. Utile pour limiter le courant ou pour respecter une contrainte d'impédance. |
| **R totale max (R1 + R2)** | Impédance totale maximale acceptée. | En ohms. Vide = pas de limite haute. Doit être ≥ R totale min. |

Raccourcis :

- **VCC usuels** : 3,3 V · 3,7 V Li-ion · 5 V · 9 V · 12 V · 24 V. Un clic remplit VCC.
- **Sorties usuelles** : 1,8 V · 2,5 V · 3,3 V. Un clic remplit la tension cible.

Les réglages **Tolérance R1**, **Tolérance R2**, **Tolérance VCC**, **Charge** et les bornes
**R totale min / max** sont regroupés dans le volet **Options avancées**, replié par défaut pour
garder une interface simple. Un résumé affiché sur le volet indique en permanence les valeurs
appliquées (par défaut : tolérances 5 % / 5 %, VCC 0 %, sans charge, R de 1 kΩ à 100 kΩ). Cliquez
sur **Options avancées** pour modifier ces valeurs ; le calcul se met à jour instantanément.

La synthèse se recalcule automatiquement à chaque modification. Seuls **VCC** et la **tension
cible** sont indispensables : tous les autres réglages ont des valeurs par défaut adaptées à une
première utilisation.

### 3.2 Résultats : « Combinaisons proposées »

Le bouton **? Comprendre** ouvre une fenêtre de guide en avant-plan : chaque notion (Vout
nominale, erreur nominale, écart pire cas, séries E, courant/puissance, classement) y est
présentée sur une carte lisible, avec un exemple et une navigation par flèches **Précédent** /
**Suivant** (ou les touches ← / →). Un clic sur le fond assombri, sur ✕ ou la touche Échap ferme
le guide (le même contenu est résumé ci-dessous).

Le menu **Trier par** propose :

- **Écart pire cas** : les paires sont classées par dispersion minimale en tenant compte des
  tolérances R1, R2 et VCC. C'est le mode recommandé pour une conception fiable.
- **Précision nominale** : les paires sont classées par plus petite erreur par rapport à la cible,
  sans tenir compte des tolérances. Utile quand les résistances sont précises ou que la dispersion
  importe peu.

Le tableau (sur grand écran) ou les cartes (sur mobile) affichent, pour chaque paire :

| Colonne / champ | Signification |
| --- | --- |
| **Rang** | Position dans le classement (1 = meilleure paire selon le tri actif). |
| **R1** | Résistance du haut, reliée à VCC. |
| **R2** | Résistance du bas, reliée à GND (et en parallèle sur la charge si une charge est saisie). |
| **Vout nominale** | Tension de sortie calculée avec les valeurs centrales de VCC, R1 et R2, **sans tolérances**. |
| **plage …** | Bornes **min et max exactes en pire cas** de la tension de sortie, tolérances comprises. |
| **Erreur nominale** | Écart en pourcentage entre Vout nominale et la tension cible : **+** si la sortie est au-dessus de la cible, **−** si elle est en dessous. La valeur en volts sous le pourcentage est l'écart absolu correspondant. |
| **Écart pire cas** | Demi-étendue maximale **± en %** autour de Vout nominale lorsque VCC, R1 et R2 varient simultanément dans leurs tolérances. |
| **cible dans la plage** | La tension cible reste à l'intérieur de `[Vout min, Vout max]` : elle est atteinte même dans le pire cas. En vert. |
| **cible hors plage** | La cible sort de la plage pire cas : la dispersion peut l'empêcher d'être atteinte. |
| **I total** | Courant total traversant le pont : `I = VCC / (R1 + R2 ∥ Rload)`. |
| **P totale** | Puissance totale fournie par la source : `P = VCC × I total`. |
| **Utiliser** | Charge la paire dans l'onglet **Calcul Vout**, recopie les tolérances et ajoute une entrée à l'historique. |
| **R totale** (cartes mobiles) | Somme `R1 + R2` de la paire. |
| **CSV** | Télécharge un fichier CSV (séparateur `;`, encodage UTF-8 avec BOM, décimales à virgule) contenant le contexte et toutes les paires affichées. |

Couleurs des pastilles d'erreur nominale :

- **vert** (`excellent`) : erreur absolue ≤ 0,05 % ;
- **bleu** (`good`) : erreur absolue ≤ 0,5 % ;
- **orange** (`fair`) : erreur absolue > 0,5 %.

**Paires proportionnelles** : sans charge, deux paires comme 1 kΩ / 2 kΩ et 10 kΩ / 20 kΩ donnent
le même rapport et la même tension. Ohmio les regroupe pour ne pas répéter le même
résultat ; la paire retenue est choisie dans la plage d'impédance demandée (ou la plus proche) afin
de proposer des rapports variés.

### 3.3 Pas à pas — exemple 5 V → 3,3 V

1. Laissez VCC à `5` et la cible à `3,3`.
2. Cliquez sur **Options avancées** pour ouvrir les réglages de tolérances. Choisissez la série
   **E24** (tolérance typique 5 %), saisissez `5` dans Tolérance R1 et Tolérance R2, `0` dans
   Tolérance VCC. Laissez `1k` et `100k` comme bornes de R totale (pour éviter des courants trop
   élevés ou des impédances trop grandes). Pour une utilisation courante, vous pouvez aussi
   laisser ces réglages repliés : les valeurs par défaut sont déjà 5 % / 5 %, VCC 0 %, sans charge,
   R de 1 kΩ à 100 kΩ.
4. Lisez la première ligne : par exemple **R1 = 2 kΩ, R2 = 3,9 kΩ** pour une Vout nominale
   d'environ 3,305 V. La plage pire cas est affichée juste en dessous.
5. Cliquez sur **? Comprendre** si un terme n'est pas clair : le guide s'ouvre en avant-plan et
   se parcourt avec **Suivant** / **Précédent**.
6. Cliquez sur **Utiliser** sur la paire souhaitée : elle s'ouvre dans **Calcul Vout** avec toutes
   les informations détaillées (puissances, schéma, code couleur).
7. Pour conserver la synthèse, cliquez sur **CSV** ; pour la retrouver dans Ohmio,
   utilisez **Utiliser** (l'entrée est ajoutée à l'historique).

## 4. Onglet « Calcul Vout »

Cet onglet calcule un pont diviseur **connu** : VCC, R1, R2 et éventuellement une charge.

### 4.1 Entrées

| Entrée | Signification | Remarques |
| --- | --- | --- |
| **Tension d'entrée VCC** | Tension d'alimentation du pont. | En volts. Les raccourcis **3,3 V · 3,7 V Li-ion · 5 V · 9 V · 12 V · 24 V** remplissent le champ. |
| **R1 — du haut (vers VCC)** | Résistance entre VCC et la sortie. | En ohms. |
| **R2 — du bas (vers GND)** | Résistance entre la sortie et GND. | En ohms. |
| **Tol. R1** | Tolérance de R1 en %. | Défaut 5. |
| **Tol. R2** | Tolérance de R2 en %. | Défaut 5. |
| **Tol. VCC** | Tolérance de VCC en %. | Défaut 0. |
| **Résistance de charge Rload** | Charge branchée en parallèle sur R2. | Vide = `∞ (à vide)`. |
| **Puissance nominale R1 / R2** | Puissance maximale admissible d'une résistance (1/8, 1/4, 1/2, 1 ou 2 W). | Sert uniquement à calculer les jauges de marge et les alertes. |

Boutons : **Enregistrer** (ajoute à l'historique), **Export CSV**, **Exemple** (recharge le cas de
référence 5 V / 10 kΩ / 10 kΩ / ±5 %).

Seuls **VCC**, **R1** et **R2** sont visibles au premier abord. Les **tolérances R1 / R2 / VCC**,
la **charge Rload** et la **puissance nominale** sont dans le volet **Options avancées**, replié
par défaut. Le résumé du volet rappelle les valeurs actives (par défaut : tolérances 5 % / 5 %,
VCC 0 %, sans charge, 0,25 W). Cliquez sur **Options avancées** pour les modifier ; les résultats,
les alertes de puissance et le code couleur en tiennent compte immédiatement.

Lorsqu'une paire est envoyée depuis la synthèse avec **Utiliser**, ses tolérances et la charge
éventuelle sont bien appliquées ; le résumé du volet Options avancées permet de vérifier d'un coup
d'œil ce qui est utilisé, même volet replié.

### 4.2 Résultat principal

- **Tension de sortie** : `Vout` nominale en grand, avec :
  - **Min · pire cas** et **Max · pire cas** : bornes exactes compte tenu des tolérances ;
  - pastille **± x % pire cas** : demi-étendue relative autour de Vout nominale ;
  - pastille **RSS ≈ ± x %** : estimation statistique ;
  - **À vide : …** (si une charge est présente) : tension de sortie sans charge, pour visualiser
    la chute ;
  - la formule appliquée (avec ou sans charge) et la mention « arithmétique exacte ».

### 4.3 Schéma animé

Le schéma SVG représente VCC, R1, le point de sortie Vout, R2, la masse et, si une charge est
saisie, la branche Rload. Chaque résistance est reliée au circuit par des liaisons verticales
explicites et épaissies (R1 → nœud Vout → R2) : le raccord de R2 reste bien visible, y compris sur
un écran de téléphone. Il affiche en direct :

- les valeurs de VCC, R1, R2, Rload et Vout ;
- les tensions aux bornes **ΔV R1** et **ΔV R2** ;
- les courants **I₁** (courant total dans R1), **I₂** (courant dans R2) et **Iout** (courant de
  charge) ;
- un flux de points lumineux animé qui circule du VCC vers la masse lorsque le calcul est
  valide, avec une branche dédiée vers la charge en surbrillance (statique si le système demande
  moins d'animations).

### 4.4 Cartes d'analyse

| Carte | Champs | Interprétation |
| --- | --- | --- |
| **Tolérances** | Repère **nom.** sur la plage min–max, **Pire cas ± %**, **Étendue totale %**, **Estimation RSS ± %**, **Contributions RSS** VCC / R1 / R2 | Le pire cas est la garantie mathématique. L'étendue totale vaut `2 × pire cas`. Le RSS combine quadratiquement les contributions : c'est une estimation de dispersion probable, pas une borne garantie. |
| **Courants & impédance** | **Courant total (R1)**, **Courant dans R2**, **Courant de sortie (charge)** (0 à vide), **Tension Thévenin Vth (à vide)**, **Impédance de sortie Rth**, **Chute en charge** (si charge), **Atténuation** (dB) | `Vth` est la tension de sortie sans charge ; `Rth = R1 ∥ R2` est l'impédance vue par la charge ; la chute en charge vaut `Vth − Vout`. L'atténuation vaut `20·log10(Vout / VCC)`. |
| **Puissances** | Dissipation de **R1**, **R2**, **Charge** (si présente), jauge `% de la puissance nominale choisie`, **Puissance totale fournie** | La jauge est verte (≤ 50 %), orange (> 50 %, marge faible) ou rouge (> 100 %, surpuissance). Une alerte s'affiche si la marge est faible ou dépassée. |
| **Simulation Monte-Carlo** | **Moyenne simulée**, **Écart-type (1σ)**, **Intervalle 95 %**, **Dans ± 1 % / ± 2 % de la nominale**, nombre de tirages | 10 000 tirages aléatoires reproductibles (graine fixe) avec tolérances indépendantes à loi uniforme sur R1, R2 et VCC. Donne une vision concrète de la dispersion probable. |
| **Code couleur des résistances** | Code 4 ou 5 anneaux de R1 et R2, noms des couleurs, tolérance | Calculé à partir de la valeur exacte et de la tolérance saisies. Une valeur nécessitant plus de chiffres significatifs que le code normalisé est signalée. |

## 5. Fonctionnalités transverses

### 5.1 Historique

- **Enregistrer** (calcul détaillé) ou **Utiliser** (synthèse) ajoute une entrée (30 maximum,
  la plus récente en premier).
- Chaque entrée mémorise VCC, Rload, R1, R2, tolérances, puissance nominale, un titre et la date.
- Icône horloge en haut : liste des entrées avec **Recharger** (restaure la configuration et
  ouvre **Calcul Vout**) et **Tout effacer**.
- Les données restent dans le `localStorage` de l'appareil, jamais envoyées sur un serveur.

### 5.2 Lien de partage

**À quoi ça sert :** transmettre à quelqu'un d'autre (collègue, forum, professeur, élève) ou
retrouver sur un autre appareil une configuration complète de calcul, sans ressaisie et sans
compte. Le lien contient tout l'état dans son fragment `#s=…` ; rien n'est envoyé à un serveur.

- L'icône **maillons** (en haut à droite) place le lien dans la barre d'adresse et le copie dans
  le presse-papiers.
- Ce que le lien encode : onglet actif, VCC, Rload, toutes les saisies des deux onglets (R1, R2,
  cible, série, tolérances, bornes d'impédance, puissance nominale), tri, thème, langue et
  précision.
- Un lien partagé `#s=…` ouvre directement le calculateur, même s'il pointe vers la racine du
  site.
- À l'ouverture dans un autre navigateur ou appareil : la configuration est rechargée, la langue
  et le thème sont appliqués, les résultats sont recalculés localement et un message de
  confirmation s'affiche.

**Cas d'usage :**

- demander de l'aide sur un calcul précis : votre interlocuteur voit exactement les mêmes valeurs
  et peut vérifier ou corriger ;
- partager un exercice ou un cas pratique avec des valeurs prédéfinies ;
- reprendre un calcul commencé sur PC sur son téléphone ;
- archiver un réglage dans un favori ou un document.

**Points d'attention :**

- Le lien est une **photo à un instant donné** : si vous modifiez le calcul ensuite, un nouveau
  lien doit être copié pour refléter les changements.
- L'**historique local n'est pas inclus** dans le lien.
- Le contenu est encodé en base64 mais **pas chiffré** : toute personne disposant du lien peut le
  lire. Il ne contient que des paramètres de calcul, pas de données sensibles.
- Ouvrir un lien partagé **remplace la configuration en cours** dans le navigateur.
- Le lien pointe vers l'adresse où Ohmio est hébergé : il fonctionne chez le
  destinataire si cette adresse est accessible (Ohmio déployé) ou s'il l'a déjà installé /
  mis en cache hors-ligne. Un lien `localhost` ne fonctionne que sur votre propre machine.

### 5.3 Langue, thème et précision

- **Langue** : Ohmio est disponible en **14 langues** : français, anglais, espagnol, allemand,
  portugais du Brésil, italien, chinois simplifié, japonais, coréen, russe, hindi, fon, yoruba et
  mina. Le bouton à deux lettres de la barre supérieure ouvre un menu avec les noms natifs
  (`Français`, `English`, `Español`, `Deutsch`, `Português (Brasil)`, `Italiano`, `简体中文`,
  `日本語`, `한국어`, `Русский`, `हिन्दी`, `Fɔngbè`, `Yorùbá`, `Mina`). La langue change
  immédiatement l'interface, les aides, les erreurs et les
  exports. Au premier lancement, l'anglais est utilisé par défaut et un **écran d'accueil de
  langue** plein écran présente les 14 langues (anglais présélectionné) avec un bouton
  **Suivant / Continuer** ; la langue n'est enregistrée qu'après ce clic et l'écran ne réapparaît
  plus ensuite. Seule la barre supérieure permet alors d'en changer. Le choix est conservé sur
  l'appareil (y compris une fois l'application installée), n'est plus redemandé aux visites
  suivantes et voyage dans le lien de partage.
- **Nombres et dates** : les décimales utilisent la virgule en français, espagnol, allemand,
  portugais, italien, russe, fon et mina (`3,30508 V`), le point en anglais, chinois, japonais,
  coréen, hindi et yoruba (`3.30508 V`). Les dates de l'historique et des exports suivent la
  locale active.
- **Thème** : le bouton thème alterne clair / sombre ; la préférence est mémorisée.
- **Précision** : le réglage (4 à 12 chiffres significatifs) s'applique à l'affichage des
  résultats et des valeurs normalisées. Les calculs internes ne sont jamais arrondis.

### 5.4 Export CSV

- **Calcul Vout → Export CSV** : contexte (date, saisies), toutes les grandeurs calculées (Vout,
  bornes, étendue, RSS, courants, puissances, Rth, atténuation).
- **Synthèse → CSV** : contexte (VCC, cible, série, charge, bornes, tolérances, tri) puis une
  ligne par paire : rang, R1, R2, R1+R2, Vout nominale, bornes pire cas, erreur nominale, écart
  pire cas, Rth, courant total, puissance totale.
- Format adapté à la langue active : en **français, espagnol, allemand, portugais, italien,
  russe, fon et mina**, séparateur `;` et décimales à virgule ; en **anglais, chinois simplifié,
  japonais, coréen, hindi et yoruba**, séparateur `,` et décimales à point. Le fichier est encodé en UTF-8 avec
  BOM pour une ouverture directe dans un tableur.

### 5.5 Installation PWA et hors-ligne

- Sur la page d'accueil, le bouton **Installer l'application** reste visible tant qu'Ohmio n'est
  pas lancé en mode application installée. Il ouvre l'invitation native du navigateur si elle est
  disponible ; sinon il affiche un guide selon la plateforme (iOS, Android ou ordinateur).
- Sur ordinateur (Chrome/Edge) : icône d'installation dans la barre d'adresse.
- Sur iPhone / iPad (Safari) : bouton Partager → **Sur l'écran d'accueil**.
- Sur Android (Chrome) : menu ⋮ → **Installer l'application** ou **Ajouter à l'écran d'accueil**.
- Après le premier chargement, Ohmio fonctionne sans connexion. Les mises à jour sont
  installées automatiquement à la visite suivante.
- Le service worker nécessite HTTPS (ou `localhost` pour les tests). Sur un simple serveur HTTP
  du réseau local (ex. `http://192.168.x.x:5173`), l'application s'affiche mais l'installation et
  le hors-ligne ne sont pas autorisés par le navigateur.
- **Aucun fichier `.apk` ni `.exe` n'est nécessaire** : l'installation PWA est proposée
  directement par le navigateur (Chrome/Edge sur PC, Chrome sur Android, Safari sur iOS). Sur
  Android, il faut donc une URL **HTTPS** (ou `localhost`) ; une fois sur cette adresse, choisir
  « Installer l'application » ou « Ajouter à l'écran d'accueil ».
- **Adresse à ouvrir sur le téléphone** : l'URL publique de l'hébergement Cloudflare Workers est
  **<https://ohmio.nelsonlevide0.workers.dev>**. L'adresse `https://ohmio.workers.dev` ne
  fonctionne pas (ce domaine appartient à Cloudflare et aucun site n'y est publié) ; si le site
  ne s'ouvre pas sur mobile, vérifiez d'abord que vous avez bien saisi l'URL complète avec
  `nelsonlevide0`.
- Pour rendre Ohmio public et l'utiliser à plusieurs, déployez le contenu de `dist/` sur un
  hébergement statique **HTTPS** (Cloudflare Workers ou Pages, Netlify, Vercel, GitHub Pages ou
  hébergement classique) puis partagez l'URL. Chaque utilisateur garde ses propres préférences et son
  historique dans son navigateur ; aucun serveur ni compte n'est nécessaire. Les étapes
  détaillées (build, hébergement, domaine personnalisé, mises à jour, vérifications) sont dans
  le [README](./README.md#déployer-ohmio-publiquement-plusieurs-utilisateurs).

## 6. Saisies acceptées

Les champs de tension et de résistance acceptent la notation d'ingénieur :

| Exemple | Valeur | Explication |
| --- | --- | --- |
| `4k7` | 4,7 kΩ | Le suffixe `k` remplace la virgule entre les chiffres. |
| `1M2` | 1,2 MΩ | Idem avec `M`. |
| `4R7` | 4,7 Ω | `R` sert de séparateur décimal (ou de multiplicateur ×1). |
| `R47` | 0,47 Ω | `R` en tête = 0,… Ω. |
| `10kΩ` | 10 kΩ | Symbole d'unité `Ω` (ou `ohm`, `ohms`) accepté et ignoré. |
| `5V` | 5 V | Symbole `V` accepté et ignoré dans les champs de tension. |
| `2,2u` | 2,2 µΩ | Virgule ou point acceptés. |
| `1e3` | 1000 | Notation scientifique. |
| `5%` | 5 | Symbole `%` accepté dans les champs de tolérance. |

Suffixes multiplicateurs : `p` (10⁻¹²), `n` (10⁻⁹), `µ` ou `u` (10⁻⁶), `m` (10⁻³), `k` ou `K`
(10³), `M` (10⁶), `G` (10⁹), `T` (10¹²).

L'affichage utilise la **virgule** comme séparateur décimal et les préfixes SI (p, n, µ, m, k, M,
G) avec l'unité (`V`, `Ω`, `A`, `W`).

## 7. Messages d'erreur et validations

- **Champ vide ou saisie invalide** : message rouge sous le champ concerné, résultat remplacé par
  un message d'alerte.
- **Valeurs strictement positives** : VCC, R1, R2, Rload, cible et bornes d'impédance doivent être
  > 0.
- **Vout cible < VCC** : un pont diviseur résistif ne peut pas élever une tension.
- **Tolérances R1 et R2** : entre 0 et 100 % exclu ; **tolérance VCC** : entre 0 et 100 % inclus.
- **R totale min ≤ R totale max**.
- La synthèse peut aussi afficher **« Aucune combinaison trouvée »** si les bornes d'impédance
  sont trop restrictives ou si la cible est incompatible avec la série choisie : élargissez les
  bornes ou prenez une série plus fine (E48/E96).

## 8. Comprendre les calculs

- **Tension de sortie** (sans charge) : `Vout = VCC × R2 / (R1 + R2)`.
- **En charge** : `R2` est remplacé par `R2 ∥ Rload = (R2 × Rload) / (R2 + Rload)`.
  `Vout = VCC × (R2 ∥ Rload) / (R1 + R2 ∥ Rload)`.
- **Courant total** : `I = VCC / (R1 + R2 ∥ Rload)`. **Courant dans R2** : `Vout / R2`.
  **Courant de charge** : `Vout / Rload`.
- **Puissances** : `P_R1 = R1 × I²`, `P_R2 = R2 × I_R2²`, `P_charge = Rload × I_charge²`,
  `P_totale = VCC × I`.
- **Thévenin** : `Vth = VCC × R2 / (R1 + R2)` et `Rth = R1 ∥ R2`. En charge :
  `Vout = Vth × Rload / (Rth + Rload)`, d'où la chute `Vth − Vout`.
- **Pire cas exact** : la sortie augmente avec VCC et R2, diminue avec R1. Les bornes exactes
  sont donc obtenues avec :
  - minimum : VCC min, R2 min (et Rload fixe), R1 max ;
  - maximum : VCC max, R2 max (et Rload fixe), R1 min.
- **Demi-étendue pire cas** : `(Vout max − Vout min) / (2 × Vout) × 100` en %. **Étendue totale** :
  `(Vout max − Vout min) / Vout × 100` en %.
- **Estimation RSS** : `RSS = √(tolVCC² + (s × tolR1)² + (s × f × tolR2)²)` avec
  `s = R1 / (R1 + R2 ∥ Rload)` et `f = Rload / (R2 + Rload)` (facteur de charge, `f = 1` à vide).
  C'est une estimation de type racine de somme des carrés, adaptée à des tolérances indépendantes.
- **Monte-Carlo** : chaque tirage choisit `VCC`, `R1`, `R2` uniformément dans
  `[nominal × (1 − tol), nominal × (1 + tol)]` (indépendamment), calcule `Vout`, puis répète
  10 000 fois. L'intervalle 95 % est délimité par les quantiles 2,5 % et 97,5 % des tirages.
  Le générateur pseudo-aléatoire utilise une graine fixe : une même configuration donne toujours
  les mêmes statistiques.
- **Erreur nominale** en synthèse : `(Vout − cible) / cible × 100`. **Écart pire cas** en synthèse :
  `(Vout max − Vout min) / (2 × Vout) × 100`.
- **Code couleur** : 4 anneaux pour 2 chiffres significatifs (chiffres 1 et 2, multiplicateur,
  tolérance), 5 anneaux pour 3 chiffres significatifs (chiffres 1, 2, 3, multiplicateur,
  tolérance).

## 9. Cas d'utilisation typiques

### 9.1 Lire un capteur 5 V avec un microcontrôleur 3,3 V

- Onglet **Trouver R1 / R2** : VCC = `5`, cible = `3,3`, série **E24** (ou E96 pour plus de
  précision), tolérances `1` ou `5` selon les résistances, tolérance VCC `0` (ou `5` si
  l'alimentation est peu stable).
- Choisissez une paire dont la plage pire cas contient 3,3 V et dont l'impédance totale reste
  faible devant l'impédance d'entrée du convertisseur (par ex. 10 kΩ à 30 kΩ).
- **Utiliser** → vérifiez la chute en charge en renseignant l'impédance d'entrée de l'ADC comme
  **Rload** si elle est connue, puis vérifiez la puissance.

### 9.2 Passer d'une batterie Li-ion (3,7 V) à 3,3 V

- VCC = `3,7` (raccourci Li-ion), cible = `3,3`, tolérances `5`/`5`, tolérance VCC `0`.
- La marge est faible (3,7 V → 3,3 V) : privilégiez l'écart pire cas et vérifiez que la cible
  reste dans la plage ; sinon une régulation LDO est préférable (voir limites).

### 9.3 Atténuer un signal 12 V vers 3,3 V

- VCC = `12`, cible = `3,3`, série **E96** ou **E24**, tolérances `1`, tolérance VCC `5`.
- Limitez R totale min/max pour obtenir une impédance compatible avec la fréquence du signal
  (attention à la capacité parasite : voir limites).

### 9.4 Vérifier un pont existant et dimensionner ses résistances

- Onglet **Calcul Vout** : saisissez VCC = `12`, R1 = `10k`, R2 = `4k7`, tolérances et puissance
  nominale (ex. 1/4 W).
- Lisez Vout nominale, la plage pire cas, les puissances dissipées et les alertes de marge.
- Ajoutez une charge (ex. `10k`) pour visualiser la chute et le courant de charge.

### 9.5 Estimer la dispersion réelle d'un lot

- Avec les tolérances de vos composants, comparez **RSS** et **Monte-Carlo** : la moyenne simulée,
  l'intervalle 95 % et le pourcentage de tirages à ±1 % indiquent la probabilité d'être proche de
  la cible, tandis que **pire cas** reste la garantie de conception.

### 9.6 Préparer le montage

- Cliquez sur **Utiliser** puis consultez la carte **Code couleur des résistances** pour identifier
  les anneaux de R1 et R2 (et vérifier la tolérance réelle).
- Enregistrez le calcul dans l'historique, ou copiez le **lien de partage** pour le transmettre.

## 10. Limites et bonnes pratiques

- **Pont purement résistif** : la tension de sortie n'est pas régulée. Si VCC varie ou si la
  charge change, Vout change proportionnellement. Pour une alimentation stable, préférez un
  régulateur (LDO) ou une référence de tension.
- **Impédance de sortie** : `Rth = R1 ∥ R2` n'est pas nulle. Une charge trop faible fait chuter
  Vout (visualisé par **Chute en charge**). Pour un signal vers un ADC, gardez `Rth` faible devant
  l'impédance d'entrée et tenez compte de la capacité d'échantillonnage.
- **Tolérances** : les calculs supposent des variations dans les bornes indiquées (et une loi
  uniforme pour Monte-Carlo). En pratique, la tolérance inclut aussi la dérive en température, le
  vieillissement et l'auto-échauffement, non modélisés séparément.
- **Puissance** : la puissance dissipée doit rester inférieure à la puissance nominale, avec une
  marge (Ohmio alerte au-delà de 50 %). Pensez au déclassement en température.
- **Fréquences élevées** : un pont diviseur résistif n'est pas compensé en fréquence ; les
  capacités parasites forment des filtres passe-bas. Utilisez plutôt une sonde atténuatrice
  compensée pour les signaux rapides.
- **RSS et Monte-Carlo** sont des **estimations statistiques** : elles supposent des erreurs
  indépendantes et ne remplacent pas les bornes pire cas exactes, qui seules garantissent le
  fonctionnement dans tous les cas.
- **VCC** : la tension saisie est celle aux bornes du pont. Si la source a une résistance interne
  ou une tolérance, intégrez-la via **Tolérance VCC** ou en ajustant VCC.

## 11. Questions fréquentes

**Pourquoi la cible n'est-elle pas exactement atteinte ?**
Les résistances normalisées ne prennent que des valeurs discrètes (séries E6 à E96). L'écart
nominal indique la meilleure approximation possible dans la série choisie. Augmentez la finesse de
série (E48/E96) ou assouplissez les bornes d'impédance pour améliorer le résultat.

**Quelle différence entre « erreur nominale » et « écart pire cas » ?**
L'erreur nominale compare la sortie calculée avec les valeurs centrales à la cible. L'écart pire
cas mesure l'ampleur de la variation possible autour de cette valeur nominale à cause des
tolérances R1, R2 et VCC.

**Que signifie « cible dans la plage » ?**
C'est le cas favorable où la tension cible reste comprise entre `Vout min` et `Vout max` : même
avec le pire tirage de tolérances, la cible est atteinte. Sinon, la cible est hors plage.

**Pourquoi deux paires 1k/2k et 10k/20k ne sont-elles pas toutes affichées ?**
Sans charge, elles ont le même rapport et donnent la même tension : Ohmio regroupe les
paires proportionnelles pour éviter les doublons et choisit celle adaptée à la plage d'impédance
demandée.

**Ohmio envoie-t-il mes données quelque part ?**
Non. Tous les calculs, l'historique et les préférences restent dans votre navigateur. Le lien de
partage encode lui-même l'état dans le fragment de l'URL.

**Comment fonctionne Ohmio hors-ligne ?**
Après le premier chargement (ou installation), un service worker met Ohmio en cache. Vous
pouvez couper le réseau et recharger la page : tout continue de fonctionner. Les mises à jour
sont prises en compte à la prochaine visite.

**Ohmio est-il disponible dans d'autres langues ?**
Oui, en **14 langues** : français, anglais, espagnol, allemand, portugais du Brésil, italien,
chinois simplifié, japonais, coréen, russe, hindi, fon, yoruba et mina. Au tout premier
lancement, un écran d'accueil dédié propose ces 14 langues (anglais présélectionné) avant
d'ouvrir la page d'accueil ; après le clic sur **Suivant**, le choix est mémorisé et cet écran ne
revient plus. Ensuite, cliquez sur le bouton à deux lettres de la barre supérieure (`FR`, `EN`,
`ES`, `DE`, `PT`, `IT`, `ZH`, `JA`, `KO`, `RU`, `HI`, `FO`, `YO`, `MI`) pour ouvrir le menu et
choisir la langue par son nom natif. Toute l'interface, les aides, les messages d'erreur, les
dates, les nombres et les exports CSV suivent la langue choisie. Le choix est inclus dans le lien
de partage.

**Pourquoi le site ne s'ouvre-t-il pas sur mon téléphone ?**
Vérifiez l'adresse saisie : l'URL publique est **https://ohmio.nelsonlevide0.workers.dev**.
L'adresse `https://ohmio.workers.dev` n'existe pas et renvoie une erreur de DNS. Il faut aussi
une connexion HTTPS (normale sur cette URL) pour que l'installation PWA et le mode hors-ligne
soient autorisés.

**Peut-on installer Ohmio sur Android sans télécharger d'APK ?**
Oui. Ohmio est une **PWA** : une fois la page ouverte en **HTTPS** (ou sur `localhost`) dans
Chrome Android, utilisez le bouton **Installer l'application** de la page d'accueil ou le menu
« Installer l'application » / « Ajouter à l'écran d'accueil ». Sur iPhone / iPad, passez par
Safari → Partager → « Sur l'écran d'accueil » (le bouton Installer affiche ce guide). Le navigateur
crée l'icône et met l'application en cache pour un usage hors-ligne. Il n'y a ni `.apk` à
installer ni magasin d'applications à traverser ; sur PC, Chrome/Edge proposent de même
l'installation depuis la barre d'adresse.

**Pourquoi ma valeur n'est-elle pas prise en compte dans le code couleur ?**
Le code couleur normalisé ne code que 2 chiffres significatifs (4 anneaux) ou 3 (5 anneaux). Une
valeur plus précise ou hors série est signalée comme hors code normalisé ; la valeur exacte reste
utilisée dans les calculs.

**Comment exporter mes résultats ?**
Utilisez **Export CSV** dans le calcul détaillé ou **CSV** dans la synthèse. Le fichier s'ouvre
directement dans un tableur : en français, espagnol, allemand, portugais, italien, russe, fon et
mina, séparateur point-virgule et virgule décimale ; en anglais, chinois simplifié, japonais,
coréen, hindi et yoruba, séparateur virgule et point décimal.
