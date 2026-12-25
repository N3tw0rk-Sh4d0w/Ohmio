# Ohmio — calculateur exact de pont diviseur de tension

**Ohmio** — *le pont diviseur, en toute précision* — est une application web progressive
(**PWA**) pour **PC et mobile**, installable et utilisable **hors-ligne**, qui calcule un pont
diviseur de tension avec une arithmétique rationnelle exacte (`BigInt`), puis ajoute ce que les
calculateurs classiques n'affichent pas : bornes pire cas exactes, dispersion statistique,
sensibilité aux tolérances séparées, charge réelle, puissances dissipées et synthèse inverse dans
les séries normalisées CEI 60063.

- **Application** : interface Svelte 5 (runes) + TypeScript, sans parrainage ni serveur : tous les
  calculs restent dans le navigateur.
- **Légèreté** : ~762 kB de JavaScript (~242 kB gzip, principal + 13 dictionnaires de langue) et ~54 kB de CSS (~10,3 kB gzip) au build ;
  les dictionnaires des 13 autres langues sont découpés en modules chargés à la demande.
- **Fiabilité** : cœur de calcul en fractions exactes, 41 tests unitaires automatisés.
- **Multilingue** : interface complète en **14 langues** (français, anglais, espagnol, allemand,
  portugais du Brésil, italien, chinois simplifié, japonais, coréen, russe, hindi, fon, yoruba et
  mina) avec l'anglais par défaut. Au tout premier lancement, un **écran d'accueil de langue**
  (anglais présélectionné, bouton Continuer) précède la page d'accueil ; ensuite le menu compact
  des barres supérieures permet de changer de langue à tout moment, la préférence est mémorisée,
  et les nombres/dates/CSV sont localisés avec la langue incluse dans le lien de partage.
- **Page d'accueil** : `/` présente l'utilité et les fonctionnalités d'Ohmio avec un **aperçu
  statique** de pont diviseur (exemple 5 V → 3,30508 V, R1 = 2 kΩ, R2 = 3,9 kΩ, ± 5 %) — schéma,
  Vout exact en fraction (195/59 V) et plage pire cas — sans aucun contrôle interactif : les
  curseurs et la saisie restent dans le calculateur ; `/app` ouvre le calculateur. Les liens de
  partage `#s=…` ouvrent directement le calculateur.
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
- **Schéma SVG animé** mis à jour en direct : valeurs, tensions (ΔV) et courants ; les liaisons
  de R1 et R2 vers le nœud de sortie sont tracées en segments explicites et épaissis pour rester
  lisibles sur mobile, avec libellé Vout repositionné pour ne jamais être tronqué ; points
  lumineux animés circulant du VCC vers la masse (branche de charge dédiée), désactivés si
  `prefers-reduced-motion`.
- **Code couleur** 4 ou 5 anneaux des résistances R1 et R2 (valeurs hors code normalisé signalées).
- Bouton **Exemple** : 5 V, 10 kΩ / 10 kΩ, ±5 % → 2,5 V, plage 2,375–2,625 V.
- Export **CSV**, enregistrement dans l'historique.

### 3. Confort, mobilité et PWA

- **Page d'accueil et navigation** : au tout premier lancement (aucune langue enregistrée), un
  **écran d'accueil de langue** plein écran (anglais présélectionné, 14 langues, bouton
  Continuer) précède toute autre page, y compris un accès direct à `/app` ou à un lien `#s=…` ;
  la préférence n'est enregistrée qu'après le clic sur Continuer. Vient ensuite la page d'accueil
  (`/`) qui explique l'utilité d'Ohmio, résume ses fonctionnalités et affiche un **aperçu
  statique** de pont diviseur : exemple 5 V → 3,30508 V avec R1 = 2 kΩ et R2 = 3,9 kΩ (± 5 %),
  schéma, Vout nominal en fraction exacte (`195/59 V`) et plage pire cas (3,191–3,415 V). Aucun
  curseur ni champ de saisie sur la page d'accueil : toute la manipulation se fait dans le
  calculateur, accessible par le bouton **Ouvrir le calculateur** (`/app`), tandis que le logo
  Ohmio ramène à l'accueil. Le routage est géré côté client (`src/lib/route.ts`) avec repli SPA
  côté hébergement ; les liens `#s=…` ouvrent directement le calculateur, et la configuration
  partagée est chargée aussitôt.
- **Interface multilingue (14 langues)** : **Français**, **English**, **Español**, **Deutsch**,
  **Português (Brasil)**, **Italiano**, **简体中文**, **日本語**, **한국어**, **Русский**,
  **हिन्दी**, **Fɔngbè**, **Yorùbá**, **Mina**. La langue se choisit dans l'écran d'accueil du
  premier lancement ou à tout moment via le bouton de la barre supérieure, qui ouvre un menu
  affichant les noms natifs ; la sélection est mémorisée localement (`ohmio-locale`) après
  validation et l'écran d'accueil de langue ne réapparaît plus.
  Textes, modales, messages d'erreur, titres CSV, dates et nombres suivent la langue active,
  avec mise à jour de l'attribut `<html lang>`, du titre et de la description de la page.
  Chaque dictionnaire est un module séparé dans `src/lib/locales/*.ts`, chargé à la demande ;
  la logique est dans `src/lib/i18n.svelte.ts` et le sélecteur dans
  `src/lib/components/LanguageMenu.svelte`.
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
- **Installation guidée** : le bouton **Installer l'application** reste visible sur la page
  d'accueil tant que l'application n'est pas lancée en mode standalone. Il déclenche l'invitation
  native (`beforeinstallprompt`) quand le navigateur la propose, sinon il ouvre un guide adapté à
  la plateforme (iOS Safari : Partager → « Sur l'écran d'accueil » ; Android Chrome : menu ⋮ →
  « Installer l'application » ou « Ajouter à l'écran d'accueil » ; ordinateur : icône dans la
  barre d'adresse).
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
| `npm run test` | Lance les tests Vitest (arithmétique exacte, notations, calcul, Monte-Carlo, synthèse, i18n) |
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
- 41 tests unitaires couvrent l'arithmétique exacte, les notations d'ingénieur, le calcul
  (charge, Thévenin, puissances, pire cas, RSS), la simulation Monte-Carlo, la synthèse
  (contraintes, tri, doublons), les catalogues de traduction (14 langues, placeholders et
  langue par défaut), le routage accueil / calculateur, les liens de partage et la détection de
  plateforme d'installation PWA.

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
  worker précache Ohmio (HTML, JS, CSS, icônes, manifeste et dictionnaires de langue) et sert le
  tout hors-ligne.
- Pour tester en local : `npm run build && npm run preview`, ouvrir `http://localhost:4173/`
  (page d'accueil) puis `/app` (calculateur), laisser le service worker s'installer puis
  recharger hors-ligne (onglet Réseau → Hors-ligne).
- Installation : sur PC (Chrome/Edge), icône d'installation dans la barre d'adresse ; sur mobile
  (Android/iOS), « Installer l'application » ou « Ajouter à l'écran d'accueil ». Le bouton
  **Installer l'application** de la page d'accueil déclenche l'invitation native si elle est
  disponible, sinon affiche le mode opératoire de la plateforme. HTTPS est requis hors `localhost`.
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

### Déployer Ohmio publiquement (plusieurs utilisateurs)

Ohmio est une application **100 % statique** : aucun serveur applicatif, compte, base de données
ni variable d'environnement n'est nécessaire. Le dossier `dist/` produit par `npm run build`
contient tout le site (HTML, JS, CSS, icônes, manifeste et service worker). Il suffit de le
publier sur un hébergement statique en **HTTPS** pour que n'importe qui puisse l'utiliser ou
l'installer comme PWA sur PC et mobile.

#### 1. Préparer et vérifier le build

```bash
npm install
npm run test
npm run check
npm run build
npm run preview   # contrôle local sur http://localhost:4173/
```

Le build doit se terminer sans erreur et créer `dist/index.html`,
`dist/manifest.webmanifest`, `dist/sw.js`, `dist/workbox-*.js` et les assets hachés dans
`dist/assets/` (y compris les dictionnaires de langue). Le repli SPA est assuré par la
configuration de l'hébergement : `not_found_handling` dans `wrangler.jsonc` pour Cloudflare
Workers, et le repli automatique vers `/index.html` de Cloudflare Pages pour les routes inconnues.

#### 2. Choisir un hébergement statique (HTTPS automatique)

- **Cloudflare Workers (configuration incluse)** : `wrangler.jsonc` publie le dossier `dist/`
  comme assets statiques avec repli SPA (`not_found_handling: "single-page-application"`), ce qui
  permet d'ouvrir directement `/app` et les liens partagés à la racine. Commande de build
  `npm run build`, commande de déploiement manuel `npx wrangler deploy`, Node 22.12 recommandé.
  Chaque `git push` sur `main` redéploie automatiquement le site via Cloudflare Workers Builds
  (compter environ une minute après le push ; vérifier ensuite l'URL publique et vider le cache
  du service worker en rechargeant la page). L'URL `*.workers.dev` générée a la forme
  `<nom-du-worker>.<sous-domaine-du-compte>.workers.dev` : avec `"name": "ohmio"` et le
  sous-domaine `nelsonlevide0`, elle vaut <https://ohmio.nelsonlevide0.workers.dev>. Le suffixe
  `workers.dev` appartient à Cloudflare : il n'est pas possible de créer un Worker à l'adresse
  exacte `https://ohmio.workers.dev` sans posséder le domaine `workers.dev`. On garde donc l'URL
  workers.dev ou on rattache un domaine personnalisé (voir plus bas).
- **Cloudflare Pages (URL courte gratuite recommandée)** : dans la console Cloudflare →
  **Workers & Pages** → **Create** → **Pages** → **Connect to Git**, sélectionner le dépôt
  `N3tw0rk-Sh4d0w/Ohmio`, nommer le projet **`ohmio`**, commande de build `npm run build`,
  dossier de sortie `dist` (variable d'environnement facultative `NODE_VERSION=22`). Le site est
  alors publié sur **<https://ohmio.pages.dev>**, bien plus court que l'URL `workers.dev`, et
  chaque `git push` sur `main` redéploie automatiquement le site. Cloudflare Pages renvoie
  automatiquement `/index.html` pour les routes inconnues (repli SPA), ce qui permet d'ouvrir
  `/app` et les liens partagés sans fichier `_redirects` supplémentaire. En ligne de commande
  après `wrangler login` :
  `npx wrangler pages project create ohmio --production-branch main` puis
  `npx wrangler pages deploy dist --project-name ohmio`. La disponibilité du sous-domaine
  `ohmio.pages.dev` dépend des projets Pages existants (aucun enregistrement actif au moment de la
  rédaction) ; en cas de collision, choisir un autre nom de projet (`ohmio-app`, etc.).
- **Netlify ou Vercel** : importer le dépôt GitHub dans la console du fournisseur, choisir le
  preset Vite / Svelte, indiquer la commande de build `npm run build`, le dossier de sortie
  `dist` et une version de Node ≥ 20.19 (Node 22.12 recommandé). Chaque `git push` sur `main`
  redéploie automatiquement le site ; un certificat HTTPS est fourni et renouvelé sans
  configuration.
- **Netlify Drop (test rapide, sans lier le dépôt)** : après `npm run build`, glisser le dossier
  `dist/` sur <https://app.netlify.com/drop>. Une URL HTTPS est disponible immédiatement ; on
  peut ensuite connecter le dépôt pour les mises à jour automatiques.
- **GitHub Pages** : gratuit et intégré au dépôt. Le plus simple est d'utiliser un dépôt nommé
  `<compte>.github.io` (URL racine, aucune configuration de chemin) ou un domaine personnalisé,
  avec `base: '/'` (valeur actuelle). Pour un site dans un sous-dossier
  `https://<compte>.github.io/Ohmio/`, régler `base: '/Ohmio/'` dans `vite.config.ts` ainsi que
  `start_url`, `scope` et les chemins d'icônes du manifeste dans le même fichier, reconstruire,
  puis publier `dist/` (branche `gh-pages` ou GitHub Actions Pages).
- **Hébergement classique (OVHcloud, Infomaniak, o2switch, serveur nginx/apache…)** : publier le
  contenu de `dist/` à la racine web en FTP/SFTP, avec un certificat HTTPS (Let's Encrypt). Pour
  un sous-répertoire, appliquer la même règle `base` que pour GitHub Pages.

Quel que soit l'hébergement, servir les fichiers **à la racine du domaine** est le cas le plus
simple : aucune modification n'est alors nécessaire. Éviter les hébergements sans HTTPS : le
service worker et l'installation PWA sont bloqués hors contexte sécurisé (seul `localhost` fait
exception pour les tests locaux).

#### 3. Partager et vérifier avec les utilisateurs

Envoyer l'URL HTTPS publique (éventuellement un QR code ou un lien de partage `#s=…`). Pour
Ohmio, l'adresse actuelle est <https://ohmio.nelsonlevide0.workers.dev> (Cloudflare Workers) ; la
cible courte gratuite, une fois le projet Cloudflare Pages `ohmio` créé, est
<https://ohmio.pages.dev>. Dans tous les cas, `https://ohmio.workers.dev` n'existe pas et
`ohmio.pages.dev` n'est actif qu'après la création du projet Pages.
Chaque utilisateur ouvre Ohmio dans son navigateur, choisit sa langue sur l'écran d'accueil du
premier lancement, puis peut l'installer depuis le bouton **Installer l'application** ou :

- PC : Chrome/Edge → icône d'installation dans la barre d'adresse ;
- Android : Chrome → « Installer l'application » ou « Ajouter à l'écran d'accueil » ;
- iOS : Safari → Partager → « Sur l'écran d'accueil ».

Aucun `.exe` ni `.apk` n'est à distribuer. Vérifier après déploiement : ouverture de l'URL en
HTTPS sur mobile et PC (vérifier qu'elle correspond bien à l'URL publique réelle), installation
PWA, bascule de langue, rechargement hors-ligne (couper le réseau après la première visite),
copie d'un lien de partage et export CSV. Les utilisateurs ont chacun leur historique et leurs
préférences dans leur propre navigateur (clés `localStorage` `ohmio-*`) : aucune donnée n'est
envoyée au serveur, il n'y a donc ni comptes ni base de données à gérer.

#### 4. Mises à jour

- Avec un hébergement relié à GitHub (Cloudflare Pages, Netlify, Vercel, GitHub Actions) :
  pousser sur `main` déclenche le build et la publication ; les visiteurs reçoivent la nouvelle
  version à leur prochaine connexion (service worker `autoUpdate`).
- En publication manuelle : relancer `npm run build` puis renvoyer le contenu de `dist/` (ne pas
  omettre `sw.js`, `manifest.webmanifest` ni `assets/`).
- En cas de changement de domaine : mettre à jour l'URL partagée ; le fragment `#s=…` reste
  lisible par la nouvelle version.

#### 5. Domaine personnalisé (optionnel)

Acheter un domaine (ex. `ohmio.example`) et le rattacher au projet Cloudflare Pages, Netlify,
Vercel ou GitHub Pages ; le certificat HTTPS est alors généré automatiquement. Sur Cloudflare
Workers, ouvrir le Worker `ohmio` → **Settings** → **Domains & Routes** → **Add** →
**Custom Domain** et saisir le domaine (les enregistrements DNS sont créés automatiquement si le
domaine est hébergé chez Cloudflare). Rien n'est à changer dans le code tant que le site est
servi à la racine du domaine.

#### Validation locale avant publication

`npm run build && npm run preview` sert l'application sur `http://localhost:4173/`. Sur PC,
Chrome/Edge proposent l'installation et le hors-ligne fonctionnent ; sur Android, le HTTPS (ou
`localhost`) est nécessaire pour que le service worker et l'installation PWA soient autorisés —
un simple accès HTTP par l'IP locale du PC ne suffit pas pour tester l'installation sur
téléphone.

## Structure du projet

```text
src/
  App.svelte                  routage accueil / calculateur, thème et effets globaux
  app.css                     design system clair/sombre, responsive
  main.ts                     point d'entrée
  lib/
    route.ts                  résolution des pages `/` et `/app` (et liens `#s=…`)
    rational.ts               fractions exactes BigInt, formatage, arrondi
    engineering.ts            analyse des saisies d'ingénieur, préfixes SI
    series.ts                 valeurs CEI 60063 (E6…E96) en millièmes d'ohm
    divider.ts                calcul direct, charge, Thévenin, pire cas, RSS
    monteCarlo.ts             simulation statistique déterministe (loi uniforme)
    synthesis.ts              recherche inverse, classement, dédoublonnage
    colors.ts                 code couleur 4/5 anneaux
    format.ts                 affichage localisé (virgule/point, signes)
    i18n.svelte.ts            langue active (14 langues), chargement, formats locaux
    locales/                  dictionnaires de traduction (en, es, de, pt, it, zh, ja, ko, ru, hi, fon, yo, gej)
    export.ts                 export CSV localisé (calcul et synthèse)
    share.ts                  encodage/décodage du lien de partage
    appState.svelte.ts        état réactif partagé, historique local
    install.svelte.ts         état d'installation PWA et détection de plateforme
    components/               Landing, CalculatorApp, onglets, Logo, schéma SVG, champs,
                              modales, LanguageMenu, LanguageOnboarding, InstallModal,
                              ThemeToggle, code couleur
tests/                        tests Vitest du cœur de calcul, des catalogues i18n, du routage
                              et de la détection de plateforme d'installation
public/                       favicon et icônes PWA
```

## Licence

[MIT](./LICENSE) — utilisation, modification et redistribution libres.
