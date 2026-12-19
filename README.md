# Ohmio — calculateur exact de pont diviseur de tension

**Ohmio** — *le pont diviseur, en toute précision* — est une application web progressive
(**PWA**) pour **PC et mobile**, installable et utilisable **hors-ligne**, qui calcule un pont
diviseur de tension avec une arithmétique rationnelle exacte (`BigInt`), puis ajoute ce que les
calculateurs classiques n'affichent pas : bornes pire cas exactes, dispersion statistique,
sensibilité aux tolérances séparées, charge réelle, puissances dissipées et synthèse inverse dans
les séries normalisées CEI 60063.

- **Application** : interface Svelte 5 (runes) + TypeScript, sans parrainage ni serveur : tous les
  calculs restent dans le navigateur.
- **Légèreté** : ~189 kB de JavaScript (~63 kB gzip) et ~35 kB de CSS (~7,4 kB gzip) au build.
- **Fiabilité** : cœur de calcul en fractions exactes, 25 tests unitaires automatisés.
- **Multilingue** : interface en **français et anglais** (détection du navigateur, bascule EN/FR,
  préférence mémorisée, nombres/dates/CSV localisés et langue incluse dans le lien de partage).
- **Dépôt GitHub** : <https://github.com/N3tw0rk-Sh4d0w/Ohmio>.

## Sommaire

- [Fonctionnalités](#fonctionnalités)
- [Démarrage rapide](#démarrage-rapide)
- [Guide d'utilisation](#guide-dutilisation)
- [Précision et fiabilité](#précision-et-fiabilité)
- [PWA et fonctionnement hors-ligne](#pwa-et-fonctionnement-hors-ligne)
- [Publier sur GitHub](#publier-sur-github)
- [Structure du projet](#structure-du-projet)
- [Licence](#licence)

## Fonctionnalités

### 1. Trouver R1 / R2 — synthèse inverse (onglet principal)

À partir d'une tension d'entrée **VCC** et d'une tension de sortie **cible**, Ohmio recherche
les meilleures paires de résistances normalisées **R1 / R2** :

- **Options avancées** repliables : à l'ouverture, seuls VCC, la cible et la série sont visibles.
  Les tolérances, la charge et les bornes d'impédance (avec leurs valeurs par défaut) restent
  accessibles en un clic, avec un résumé toujours lisible de ce qui est appliqué.
- séries **E6, E12, E24, E48, E96** (0,1 Ω à 10 MΩ, séries CEI 60063) ;
- tolérances **séparées** R1, R2 et VCC, charge optionnelle en parallèle sur R2 ;
- bornes d'impédance totale `R1 + R2` optionnelles ;
- deux classements : **écart pire cas** (tolérances comprises) ou **précision nominale** ;
- regroupement intelligent des paires proportionnelles (1 kΩ / 2 kΩ et 10 kΩ / 20 kΩ) pour
  proposer des rapports variés et retenir la paire adaptée à la plage d'impédance demandée ;
- affichage pour chaque paire : Vout nominale et sa **plage pire cas**, erreur nominale (en % et
  en volts), écart pire cas, cible contenue ou non dans la plage, courant total, puissance totale ;
- guide **« ? Comprendre »** en fenêtre avant-plan, expliqué étape par étape avec de grands
  caractères et une navigation par flèches, pour chaque colonne et chaque critère de tri ;
- bouton **Utiliser** : charge la paire dans le calculateur détaillé et l'ajoute à l'historique ;
- export **CSV** de la synthèse.

### 2. Calcul Vout — calcul détaillé

- Saisie de VCC, R1, R2, puis **Options avancées** repliables (tolérances R1 / R2 / VCC, charge
  optionnelle **Rload** en parallèle sur R2, puissance nominale des résistances) avec un résumé
  permanent des valeurs appliquées.
- Sortie nominale, sortie à vide, **plage min / max pire cas exacte**, demi-étendue et étendue
  totale en pourcentage.
- **Estimation RSS** avec décomposition exacte des contributions VCC, R1 et R2 (facteur de charge
  inclus).
- **Simulation Monte-Carlo** reproductible (10 000 tirages à loi uniforme indépendante) : moyenne,
  écart-type, intervalle 95 %, part des tirages à ±1 % / ±2 % de la tension nominale.
- **Modèle de Thévenin** : tension à vide `Vth`, impédance de sortie `Rth = R1 ∥ R2`, chute en
  charge.
- Courants : courant total (R1), courant dans R2, courant de charge.
- Puissances dissipées dans R1, R2 et la charge, puissance totale fournie, jauges de marge par
  rapport à la puissance nominale et alertes au-delà de 50 % (marge faible) et 100 %
  (surpuissance).
- **Schéma SVG animé** mis à jour en direct : valeurs, tensions (ΔV) et courants ; points
  lumineux animés circulant du VCC vers la masse (branche de charge dédiée), désactivés si
  `prefers-reduced-motion`.
- **Code couleur** 4 ou 5 anneaux des résistances R1 et R2 (valeurs hors code normalisé signalées).
- Bouton **Exemple** : 5 V, 10 kΩ / 10 kΩ, ±5 % → 2,5 V, plage 2,375–2,625 V.
- Export **CSV**, enregistrement dans l'historique.

### 3. Confort, mobilité et PWA

- **Interface bilingue français / anglais** : langue détectée depuis le navigateur au premier
  lancement (français pour un navigateur francophone, anglais sinon), bouton **EN / FR** dans la
  barre supérieure, préférence mémorisée localement, textes, modales, messages d'erreur, titres
  CSV, dates et nombres localisés (virgule ou point décimal), attribut `<html lang>` mis à jour.
  Le dictionnaire anglais est dans `src/lib/i18n.svelte.ts` (facile à étendre).
- Identité visuelle **Ohmio** : marque de pont diviseur stylisée (R1/R2, nœud de sortie cyan et
  piste technique sur fond bleu nuit), déclinée en favicon, icônes PWA 192/512/maskable/Apple et
  icône d'en-tête.
- Thème **clair** et thème **sombre** repensé (graphite doux, contraste élevé), avec préférence
  système et application avant premier rendu pour éviter tout flash.
- Interface responsive : cartes de résultats sur mobile, tableau complet sur grand écran, champs
  adaptés au clavier numérique.
- **VCC usuels** et **sorties usuelles** en un clic (3,3 V, 3,7 V Li-ion, 5 V, 9 V, 12 V, 24 V ;
  1,8 V, 2,5 V, 3,3 V).
- Réglage du nombre de chiffres significatifs affichés (4 à 12, défaut 6).
- **Historique local** (30 entrées max.) avec rechargement en un clic ; données stockées uniquement
  sur l'appareil, avec repli sûr si `localStorage` est indisponible.
- **Lien de partage** : encode l'état complet dans l'URL pour transmettre un calcul précis (voir
  [Partage d'un calcul par lien](#4-partage-dun-calcul-par-lien)).
- **Aide pédagogique** intégrée : formules, définitions, notation d'ingénieur, portée des
  estimations statistiques ; boutons **?** contextuels sur les champs (dont le détail des séries
  normalisées CEI 60063).
- **PWA installable** : manifeste, icônes 192/512/maskable, service worker Workbox précachant
  Ohmio pour un fonctionnement hors-ligne avec mise à jour automatique.
- Export **CSV** uniquement (calcul détaillé et synthèse), sans dépendance externe, avec
  en-têtes, séparateur et décimales adaptés à la langue active.

### 4. Partage d'un calcul par lien

L'icône **maillons** (en haut à droite) copie un lien qui permet de **transmettre une
configuration complète** ou de la retrouver sur un autre appareil. Le lien encode dans son
fragment `#s=…` l'onglet actif, VCC, Rload, toutes les saisies des deux onglets (y compris les
options avancées), le tri, le thème, la langue et la précision d'affichage. Aucune donnée n'est
envoyée sur un serveur : à l'ouverture, Ohmio recharge la configuration et recalcule les résultats
localement.

**À quoi ça sert :**

- demander de l'aide ou faire vérifier un calcul précis sur un forum, une messagerie ou à un
  collègue, qui voit exactement les mêmes réglages et valeurs ;
- partager un exercice ou un cas d'école avec des valeurs prédéfinies ;
- passer un calcul d'un PC à un téléphone sans le ressaisir ;
- conserver un réglage précis dans un favori ou un document.

**À savoir :**

- le lien est une **photo à un instant donné** : modifier le calcul ensuite ne met pas à jour un
  lien déjà partagé ; il faut copier un nouveau lien ;
- l'**historique local n'est pas inclus** ;
- le contenu est encodé en base64 mais **pas chiffré** : toute personne ayant le lien peut le
  lire (il ne contient que des paramètres de calcul) ;
- ouvrir un lien partagé **remplace la configuration en cours** ;
- pour le destinataire, Ohmio doit être accessible à l'adresse du lien (version déployée,
  ou Ohmio déjà installé/caché hors-ligne si le service worker est actif).

## Démarrage rapide

Prérequis : **Node.js 22.12+** (ou 20.19+) et npm.

```bash
npm install
npm run dev       # serveur de développement (accessible sur le réseau local pour tester sur mobile)
npm run build     # build de production + service worker dans dist/
npm run preview   # prévisualise le build de production
npm run test      # tests unitaires Vitest
npm run check     # vérification TypeScript / Svelte
```

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur Vite avec rechargement à chaud, exposition réseau (`server.host = true`) |
| `npm run build` | Génère `dist/` avec assets hachés, manifeste et service worker Workbox |
| `npm run preview` | Sert `dist/` localement (nécessaire pour tester le service worker) |
| `npm run test` | Lance les 25 tests Vitest (arithmétique exacte, notations, calcul, Monte-Carlo, synthèse) |
| `npm run check` | `svelte-check` (0 erreur / 0 avertissement attendu) |

## Guide d'utilisation

Le **guide utilisateur complet** se trouve dans [`GUIDE_UTILISATEUR.md`](./GUIDE_UTILISATEUR.md) :
il explique chaque entrée, chaque résultat, les cas d'utilisation typiques, les formules, les
saisies acceptées et les limites.

En résumé :

1. **Trouver R1 / R2** : saisissez VCC, la tension cible, la série, les tolérances et
   éventuellement la charge et les bornes `R1 + R2`. Lisez les combinaisons proposées, cliquez sur
   **? Comprendre** au besoin, puis sur **Utiliser** pour ouvrir une paire dans le calcul détaillé.
2. **Calcul Vout** : saisissez VCC, R1, R2, les tolérances, la charge et la puissance nominale.
   Consultez la plage pire cas, le RSS, le Monte-Carlo, le schéma, les puissances et le code
   couleur.

### Principaux cas d'utilisation

- Adapter une sortie de capteur ou un signal à l'entrée d'un microcontrôleur (5 V → 3,3 V, 12 V →
  3,3 V).
- Alimenter un montage 3,3 V depuis une batterie Li-ion (3,7 V) ou un bus 5 V / 12 V.
- Créer une référence ou une polarisation précise avec des résistances normalisées E24/E96.
- Estimer la chute réelle introduite par une charge (Rload) et la marge de puissance des
  résistances.
- Vérifier si une cible reste tenue dans le pire cas (tolérances R1, R2 et VCC) et estimer la
  dispersion probable (RSS et Monte-Carlo).
- Retrouver rapidement le code couleur de R1 / R2 pour le montage.

## Précision et fiabilité

- Toute l'arithmétique du cœur (`src/lib/rational.ts`) est **rationnelle exacte** : numérateurs et
  dénominateurs `BigInt` réduits par PGCD. Aucun flottant binaire n'intervient dans les calculs de
  tension, courant, puissance, pire cas ou synthèse.
- L'arrondi n'a lieu qu'à l'affichage (`formatSignificant`, `formatFixed`), avec arrondi
  demi-supérieur exact.
- Les seuls flottants sont les estimations statistiques (RSS, Monte-Carlo, atténuation en dB) et
  les pré-filtres de performance de la synthèse ; les candidats retenus sont recalculés
  exactement avant le classement final.
- Saisies d'ingénieur acceptées : `4k7`, `1M2`, `4R7`, `R47`, `10kΩ`, `4,7k`, `5V`, `470u`, `1e3`,
  virgule ou point. Suffixes : `p`, `n`, `µ/u`, `m`, `k/K`, `M`, `G`, `T`.
- Validations : valeurs strictement positives, `Vout < VCC`, tolérances R1/R2 dans `[0, 100 %[`,
  tolérance VCC dans `[0, 100 %]`, `R min ≤ R max`.
- 25 tests unitaires couvrent l'arithmétique exacte, les notations d'ingénieur, le calcul
  (charge, Thévenin, puissances, pire cas, RSS), la simulation Monte-Carlo et la synthèse
  (contraintes, tri, doublons).

### Formules clés

- À vide : `Vout = VCC · R2 / (R1 + R2)`.
- En charge : remplacer `R2` par `R2 ∥ Rload = R2·Rload / (R2 + Rload)`.
- Thévenin : `Rth = R1 ∥ R2`.
- Pire cas exact (la sortie croît avec VCC et R2, décroît avec R1) :
  - `Vout min` avec `VCC min`, `R2 min`, `R1 max` (et `Rload` fixe) ;
  - `Vout max` avec `VCC max`, `R2 max`, `R1 min`.
- Erreur nominale : `(Vout − Vcible) / Vcible × 100` (signe `+` au-dessus de la cible).
- Écart pire cas : `(Vout max − Vout min) / (2 · Vout) × 100`.
- Sensibilités relatives : `s = R1 / (R1 + R2eff)` et facteur de charge
  `Rload / (R2 + Rload)` :
  `RSS = √(tolVCC² + (s·tolR1)² + (s·Rload/(R2+Rload)·tolR2)²)`.
  Le RSS est une **estimation statistique**, pas une garantie : le pire cas exact reste la
  référence de fiabilité.
- Monte-Carlo : `R1' = R1·(1 + tolR1·(2u−1))`, idem R2 et VCC avec `u ∈ [0, 1[` uniforme
  indépendant, puis calcul de `Vout'` avec la même formule (charge comprise). Les quantiles
  2,5 % / 97,5 % donnent l'intervalle 95 %.

## PWA et fonctionnement hors-ligne

- Le build génère `dist/manifest.webmanifest`, `dist/sw.js` et `dist/workbox-*.js` ; le service
  worker précache Ohmio (HTML, JS, CSS, icônes, manifeste) et sert le tout hors-ligne.
- Pour tester en local : `npm run build && npm run preview`, ouvrir `http://localhost:4173/`,
  laisser le service worker s'installer puis recharger hors-ligne (onglet Réseau → Hors-ligne).
- Installation : sur PC (Chrome/Edge), icône d'installation dans la barre d'adresse ; sur mobile
  (Android/iOS), « Ajouter à l'écran d'accueil ». HTTPS est requis hors `localhost`.
- Mise à jour automatique (`registerType: 'autoUpdate'`) : une nouvelle version est activée au
  prochain chargement.

## Publier sur GitHub

Le dépôt est prêt à être poussé : `node_modules/` et `dist/` sont ignorés par `.gitignore`, la
licence MIT est incluse et aucun secret n'est nécessaire.

```bash
git init
git add .
git commit -m "Ohmio — calculateur exact de pont diviseur de tension (PWA Svelte)"
git branch -M main
git remote add origin https://github.com/<compte>/<depot>.git
git push -u origin main
```

### Déployer pour tester avec des utilisateurs

Le dépôt reste **agnostique de la plateforme** par défaut (build pour la racine `/`). Trois
chemins simples, tous en **HTTPS** (obligatoire pour l'installation PWA et le service worker sur
mobile, hors `localhost`) :

1. **Netlify Drop / Cloudflare Pages (le plus rapide)** : lancer `npm run build`, puis glisser le
   dossier `dist/` sur <https://app.netlify.com/drop> (ou importer le dépôt dans Cloudflare Pages
   / Vercel avec `npm run build` et `dist` comme dossier de sortie). Une URL HTTPS est fournie
   immédiatement : il suffit de l'envoyer aux testeurs.
2. **GitHub Pages** : si le site est servi dans un sous-dossier
   `https://<compte>.github.io/Ohmio/`, régler `base: '/Ohmio/'` dans `vite.config.ts`, ainsi que
   `start_url`, `scope` et les chemins d'icônes du manifeste dans le même fichier, puis
   reconstruire. Publier ensuite `dist/` (branche `gh-pages` ou action GitHub Pages). Pour un
   domaine personnalisé ou `<compte>.github.io`, garder `base: '/'`.
3. **Validation locale avant publication** : `npm run build && npm run preview` sert l'app sur
   `http://localhost:4173/`. Sur PC, Chrome/Edge proposent l'installation et le hors-ligne
   fonctionnent ; sur Android, le HTTPS (ou `localhost`) est nécessaire pour que le service
   worker et l'installation PWA soient autorisés — un simple accès HTTP par l'IP locale du PC ne
   suffit pas pour tester l'installation sur téléphone.

Une fois l'URL HTTPS en ligne, partagez-la : chaque testeur peut utiliser Ohmio directement dans
son navigateur ou l'installer via le navigateur (PC : icône d'installation dans la barre
d'adresse ; Android/iOS : « Installer l'application » / « Ajouter à l'écran d'accueil »). Aucun
`.exe` ni `.apk` n'est à distribuer. Le bouton **Partage** (maillons) permet aussi d'envoyer un
lien contenant un calcul précis, langue et thème compris.

## Structure du projet

```text
src/
  App.svelte                  coque, onglets, thème, modales, partage
  app.css                     design system clair/sombre, responsive
  main.ts                     point d'entrée
  lib/
    rational.ts               fractions exactes BigInt, formatage, arrondi
    engineering.ts            analyse des saisies d'ingénieur, préfixes SI
    series.ts                 valeurs CEI 60063 (E6…E96) en millièmes d'ohm
    divider.ts                calcul direct, charge, Thévenin, pire cas, RSS
    monteCarlo.ts             simulation statistique déterministe (loi uniforme)
    synthesis.ts              recherche inverse, classement, dédoublonnage
    colors.ts                 code couleur 4/5 anneaux
    format.ts                 affichage localisé (virgule/point, signes)
    i18n.svelte.ts            langue active (fr/en), traductions, formats locaux
    export.ts                 export CSV localisé (calcul et synthèse)
    share.ts                  encodage/décodage du lien de partage
    appState.svelte.ts        état réactif partagé, historique local
    components/               onglets, Logo, schéma SVG, champs, modales, code couleur
tests/                        tests Vitest du cœur de calcul
public/                       favicon et icônes PWA
```

## Licence

[MIT](./LICENSE) — utilisation, modification et redistribution libres.
