export type Locale = 'fr' | 'en';

export const LOCALES: Locale[] = ['fr', 'en'];

function detectInitialLocale(): Locale {
  if (typeof window === 'undefined') return 'fr';
  try {
    const saved = localStorage.getItem('ohmio-locale') ?? localStorage.getItem('diviseur-locale');
    if (saved === 'fr' || saved === 'en') return saved;
  } catch {
    // stockage indisponible : détection par le navigateur
  }
  const nav = (typeof navigator !== 'undefined' ? navigator.language : 'fr').toLowerCase();
  return nav.startsWith('fr') ? 'fr' : 'en';
}

export const i18nState = $state<{ locale: Locale }>({ locale: detectInitialLocale() });

/**
 * Traductions anglaises indexées par le texte français source.
 * `t()` renvoie la clé telle quelle en français (avec interpolation) et la
 * traduction anglaise correspondante si elle existe.
 */
const EN: Record<string, string> = {
  // Application / en-tête
  'Trouver R1 / R2': 'Find R1 / R2',
  'Calcul Vout': 'Calculate Vout',
  'Nombre de chiffres significatifs affichés': 'Number of significant digits displayed',
  'Précision': 'Precision',
  "Précision d'affichage": 'Display precision',
  '{n} chiffres': '{n} digits',
  "Ouvrir l'aide": 'Open help',
  'Aide & pédagogie': 'Help & learning',
  "Ouvrir l'historique ({n} entrées)": 'Open history ({n} entries)',
  'Historique local': 'Local history',
  'Copier le lien de partage': 'Copy share link',
  'Passer en thème clair': 'Switch to light theme',
  'Passer en thème sombre': 'Switch to dark theme',
  'Thème clair': 'Light theme',
  'Thème sombre': 'Dark theme',
  'Calcul exact par fractions · fonctionne hors-ligne · installable sur PC et mobile':
    'Exact fraction-based math · works offline · installable on desktop & mobile',
  'Configuration partagée chargée depuis le lien.': 'Shared configuration loaded from the link.',
  'Passer en anglais': 'Switch to English',
  'Passer en français': 'Switch to French',
  'Ohmio — Calculateur exact de pont diviseur': 'Ohmio — Exact voltage divider calculator',
  'Pont diviseur · exact & hors-ligne': 'Voltage divider · exact & offline',

  // Erreurs de saisie (communes)
  'Entrez une tension.': 'Enter a voltage.',
  'Entrez une cible.': 'Enter a target.',
  'Entrez une résistance.': 'Enter a resistance.',
  'Saisie invalide (ex. : 5 ou 3,3).': 'Invalid value (e.g. 5 or 3.3).',
  'Saisie invalide (ex. : 3,3).': 'Invalid value (e.g. 3.3).',
  'Saisie invalide (ex. : 10k).': 'Invalid value (e.g. 10k).',
  'Saisie invalide (ex. : 4k7, 10k).': 'Invalid value (e.g. 4k7, 10k).',
  'Saisie invalide (ex. : 10k, 1M).': 'Invalid value (e.g. 10k, 1M).',
  'Saisie invalide (ex. : 5).': 'Invalid value (e.g. 5).',
  'Saisie invalide (ex. : 5 ou 0,1).': 'Invalid value (e.g. 5 or 0.1).',
  'Saisie invalide.': 'Invalid value.',
  'Doit être strictement positive.': 'Must be strictly positive.',
  'Doit être positive.': 'Must be positive.',
  'Doit être strictement inférieure à VCC.': 'Must be strictly less than VCC.',
  'Doit être ≥ R min.': 'Must be ≥ R min.',
  'Doit être positif ou nul.': 'Must be zero or positive.',
  'Doit être inférieur à 100 %.': 'Must be less than 100%.',
  'Doit être inférieur ou égal à 100 %.': 'Must be at most 100%.',
  'Maximum 100 %.': 'Maximum 100%.',

  // Synthèse : erreurs métier
  'VCC doit être strictement positif.': 'VCC must be strictly positive.',
  'La tension cible doit être strictement positive.': 'Target voltage must be strictly positive.',
  'La tension cible doit être strictement inférieure à VCC.': 'Target voltage must be strictly less than VCC.',
  'La résistance de charge doit être strictement positive.': 'Load resistance must be strictly positive.',
  "La borne minimale d'impédance doit être strictement positive.": 'Minimum impedance bound must be strictly positive.',
  "La borne maximale d'impédance doit être strictement positive.": 'Maximum impedance bound must be strictly positive.',
  "La borne minimale d'impédance dépasse la borne maximale.": 'Minimum impedance bound exceeds the maximum bound.',
  'La tolérance R1 doit être comprise entre 0 et 100 % (exclu).': 'R1 tolerance must be between 0 and 100% (exclusive).',
  'La tolérance R2 doit être comprise entre 0 et 100 % (exclu).': 'R2 tolerance must be between 0 and 100% (exclusive).',
  'La tolérance VCC doit être comprise entre 0 et 100 %.': 'VCC tolerance must be between 0 and 100%.',
  'Série normalisée vide.': 'Empty standard series.',
  "Aucune combinaison ne respecte les contraintes d'impédance.": 'No combination satisfies the impedance constraints.',

  // Synthèse : formulaire et libellés
  'Synthèse inverse · fonction principale': 'Inverse synthesis · main feature',
  'Trouver R1 et R2 pour une Vout cible': 'Find R1 and R2 for a target Vout',
  'CEI 60063': 'IEC 60063',
  "Tension d'entrée VCC": 'Input voltage VCC',
  'Tension de sortie cible': 'Target output voltage',
  'Strictement inférieure à VCC': 'Strictly less than VCC',
  'Série normalisée': 'Standard series',
  '{hint} · {count} valeurs de 0,1 Ω à 10 MΩ': '{hint} · {count} values from 0.1 Ω to 10 MΩ',
  '1 % typique': '1% typical',
  '2 % typique': '2% typical',
  '5 % typique': '5% typical',
  '20 % typique': '20% typical',
  'Options avancées': 'Advanced options',
  'Tolérances, charge, plage d’impédance': 'Tolerances, load, impedance range',
  'Valeurs à corriger': 'Values to fix',
  'Tolérance R1': 'R1 tolerance',
  'Tolérance R2': 'R2 tolerance',
  'Tolérance VCC': 'VCC tolerance',
  'Charge (optionnelle)': 'Load (optional)',
  '∞ (à vide)': '∞ (no load)',
  'En parallèle sur R2': 'In parallel with R2',
  'R totale min (R1 + R2)': 'Min total R (R1 + R2)',
  'R totale max (R1 + R2)': 'Max total R (R1 + R2)',
  'Vide = sans limite': 'Empty = no limit',
  'R {min} à {max} Ω': 'R {min} to {max} Ω',
  'R sans limite': 'R unlimited',
  'sans charge': 'no load',
  'charge {load} Ω': 'load {load} Ω',
  'VCC usuels': 'Common VCC',
  'Sorties usuelles': 'Common outputs',
  'Logique 3,3 V': '3.3 V logic',
  '3,3 V': '3.3 V',
  '3,7 V · Li-ion': '3.7 V · Li-ion',
  'Batterie Li-ion': 'Li-ion battery',
  'Logique 5 V / USB': '5 V logic / USB',
  'Remplit la tension cible avec {v} V': 'Fills the target voltage with {v} V',

  // Synthèse : résultats
  'Classées par écart pire cas (tolérances comprises)': 'Sorted by worst-case spread (tolerances included)',
  'Classées par précision nominale': 'Sorted by nominal accuracy',
  'Combinaisons proposées': 'Suggested combinations',
  'Que signifient Vout nominale, erreur nominale et écart pire cas ?':
    'What do nominal Vout, nominal error and worst-case spread mean?',
  'Comprendre': 'Understand',
  ' les colonnes et le classement': ' columns and ranking',
  'Trier par': 'Sort by',
  'Critère de tri': 'Sort criterion',
  'Écart pire cas': 'Worst-case spread',
  'Précision nominale': 'Nominal accuracy',
  'Guide de lecture des combinaisons': 'How to read the combinations',
  'Vout nominale': 'Nominal Vout',
  'Tension obtenue avec les valeurs centrales de VCC, R1 et R2, sans tenir compte des tolérances. La ligne « plage … » donne les bornes min et max exactes en pire cas.':
    'Voltage obtained with the central values of VCC, R1 and R2, ignoring tolerances. The “range …” line gives the exact worst-case min and max bounds.',
  'Erreur nominale': 'Nominal error',
  'Écart en pourcentage entre Vout nominale et la tension cible : + si la sortie est au-dessus de la cible, − si elle est en dessous. Le nombre en volts est l’écart absolu correspondant.':
    'Percentage difference between nominal Vout and the target voltage: + if the output is above the target, − if below. The value in volts is the corresponding absolute difference.',
  'Dispersion maximale ± en % autour de Vout nominale lorsque VCC, R1 et R2 varient en même temps dans leurs tolérances. « Cible dans la plage » signifie que la cible reste atteinte même dans le pire cas ; « cible hors plage » signale le contraire.':
    'Maximum ± spread in % around nominal Vout when VCC, R1 and R2 vary simultaneously within their tolerances. “Target within range” means the target is still reached even in the worst case; “target out of range” means the opposite.',
  'Classement': 'Ranking',
  'Écart pire cas classe les paires par dispersion minimale ; Précision nominale les classe par plus petite erreur sans tolérances. Le tri change l’ordre d’affichage, pas les valeurs calculées.':
    'Worst-case spread ranks pairs by smallest spread; Nominal accuracy ranks them by smallest error without tolerances. Sorting changes the display order, not the calculated values.',
  'Séries E et impédance': 'E-series and impedance',
  'Les séries CEI 60063 (E6 à E96) limitent les valeurs normalisées disponibles. R totale = R1 + R2 sert à respecter la plage d’impédance demandée et à limiter le courant.':
    'IEC 60063 series (E6 to E96) limit the available standard values. Total R = R1 + R2 is used to meet the requested impedance range and limit current.',
  'Courant total et puissance totale': 'Total current and total power',
  'I total = VCC / (R1 + R2) traverse le pont ; P totale = VCC × I total est la puissance fournie par la source. À vérifier pour dimensionner les résistances et l’alimentation.':
    'I total = VCC / (R1 + R2) flows through the divider; P total = VCC × I total is the power supplied by the source. Check these to size resistors and power supply.',
  '{count} paire': '{count} pair',
  '{count} paires': '{count} pairs',
  'La dispersion liée aux tolérances R1, R2 et VCC est prise en compte dans le classement.':
    'Spread due to R1, R2 and VCC tolerances is taken into account in the ranking.',
  'Tri sur l’erreur nominale ; la colonne « pire cas » montre la dispersion avec tolérances.':
    'Sorted by nominal error; the “worst case” column shows spread including tolerances.',
  'Résistance du haut, reliée à VCC': 'Top resistor, connected to VCC',
  'Résistance du bas, reliée à GND': 'Bottom resistor, connected to GND',
  'Tension de sortie avec les valeurs centrales ; la plage indique les bornes pire cas':
    'Output voltage with central values; the range shows worst-case bounds',
  'Écart entre Vout nominale et la tension cible (en % et en volts)':
    'Difference between nominal Vout and target voltage (% and volts)',
  'Dispersion maximale ± due aux tolérances R1, R2 et VCC': 'Maximum ± spread due to R1, R2 and VCC tolerances',
  'Courant total dans le pont : I = VCC / (R1 + R2)': 'Total current in the divider: I = VCC / (R1 + R2)',
  'Puissance totale fournie par la source : P = VCC × I': 'Total power supplied by the source: P = VCC × I',
  'Action': 'Action',
  'plage {min} – {max}': 'range {min} – {max}',
  'cible dans la plage': 'target within range',
  'cible hors plage': 'target out of range',
  'Utiliser': 'Use',
  'R totale {value} · {series}': 'Total R {value} · {series}',
  'Valeurs centrales, sans tolérances ; plage = bornes pire cas':
    'Central values, no tolerances; range = worst-case bounds',
  'Écart entre Vout nominale et la cible : + au-dessus, − en dessous':
    'Difference between nominal Vout and target: + above, − below',
  'Courant total': 'Total current',
  'Puissance totale': 'Total power',
  'Utiliser cette paire': 'Use this pair',
  "Sans charge, les paires proportionnelles (ex. 1k/2k et 10k/20k) sont regroupées pour proposer des rapports variés ; la paire retenue est choisie dans la plage d'impédance demandée. La plage min–max et l'écart pire cas reposent sur des calculs exacts avec les tolérances R1, R2 et VCC séparées. « Utiliser » charge la paire dans le calculateur détaillé et l'ajoute à l'historique.":
    'Without a load, proportional pairs (e.g. 1k/2k and 10k/20k) are grouped to offer varied ratios; the retained pair is chosen within the requested impedance range. The min–max range and worst-case spread rely on exact calculations with separate R1, R2 and VCC tolerances. “Use” loads the pair into the detailed calculator and adds it to history.',
  'Aucune combinaison trouvée': 'No combination found',
  "Élargissez les bornes d'impédance ou choisissez une série plus fine.":
    'Widen the impedance bounds or choose a finer series.',
  'Synthèse en attente': 'Synthesis pending',
  'Corrigez les champs signalés pour lancer la recherche.': 'Fix the highlighted fields to start the search.',
  'Cible {vout} V · VCC {vcc} V': 'Target {vout} V · VCC {vcc} V',
  'R1 {r1} · R2 {r2} · {series} · écart pire cas {worst}':
    'R1 {r1} · R2 {r2} · {series} · worst-case spread {worst}',
  'Export CSV téléchargé.': 'CSV export downloaded.',

  // Calculateur
  '0,125 W (1/8 W)': '0.125 W (1/8 W)',
  '0,25 W (1/4 W)': '0.25 W (1/4 W)',
  '0,5 W (1/2 W)': '0.5 W (1/2 W)',
  '1 W (1 W)': '1 W',
  '2 W (2 W)': '2 W',
  'Puissance nominale dépassée sur {label} : choisissez une résistance de puissance supérieure.':
    'Power rating exceeded on {label}: choose a higher-power resistor.',
  'Marge faible sur {label} : plus de 50 % de la puissance nominale utilisée.':
    'Low margin on {label}: more than 50% of the power rating used.',
  'Corrigez les champs signalés pour obtenir le résultat.': 'Fix the highlighted fields to get the result.',
  'Erreur de calcul.': 'Calculation error.',
  'Paramètres incomplets.': 'Incomplete parameters.',
  'Pont diviseur': 'Voltage divider',
  'Source & résistances': 'Source & resistors',
  'Exact': 'Exact',
  'Virgule ou point acceptés · ex. 5, 3.3, 12': 'Comma or dot accepted · e.g. 5, 3.3, 12',
  'Tensions usuelles': 'Common voltages',
  'R1 — du haut (vers VCC)': 'R1 — top (to VCC)',
  'R2 — du bas (vers GND)': 'R2 — bottom (to GND)',
  'Ex. : 4k7, 10k, 1M': 'E.g. 4k7, 10k, 1M',
  'Tolérances, charge, puissance nominale': 'Tolerances, load, power rating',
  'Tol. R1': 'Tol. R1',
  'Tol. R2': 'Tol. R2',
  'Tol. VCC': 'Tol. VCC',
  'Résistance de charge Rload': 'Load resistance Rload',
  'Branchée en parallèle sur R2': 'Connected in parallel with R2',
  'Puissance nominale R1 / R2': 'R1 / R2 power rating',
  'Sert à calculer la marge de dissipation': 'Used to compute the dissipation margin',
  'Enregistrer': 'Save',
  'Export CSV': 'Export CSV',
  'Exemple': 'Example',
  'Tension de sortie': 'Output voltage',
  'Min · pire cas': 'Min · worst case',
  'Max · pire cas': 'Max · worst case',
  '± {value} % pire cas': '± {value} % worst case',
  'RSS ≈ ± {value} %': 'RSS ≈ ± {value} %',
  'À vide : {value}': 'No load: {value}',
  'arithmétique exacte': 'exact arithmetic',
  'Tolérances': 'Tolerances',
  'nom.': 'nom.',
  'Pire cas': 'Worst case',
  'Étendue totale': 'Total span',
  'Estimation RSS': 'RSS estimate',
  'Contributions RSS : VCC {vcc} % · R1 {r1} % · R2 {r2} %':
    'RSS contributions: VCC {vcc} % · R1 {r1} % · R2 {r2} %',
  'Courants & impédance': 'Currents & impedance',
  'Courant total (R1)': 'Total current (R1)',
  'Courant dans R2': 'Current in R2',
  'Courant de charge': 'Load current',
  'Tension Thévenin Vth (à vide)': 'Thévenin voltage Vth (no load)',
  'Impédance de sortie Rth': 'Output impedance Rth',
  'Chute en charge': 'Drop under load',
  'Atténuation': 'Attenuation',
  'Puissances': 'Power',
  'Charge': 'Load',
  '{usage} % de {rating}': '{usage} % of {rating}',
  'Puissance totale fournie': 'Total power supplied',
  'Simulation Monte-Carlo': 'Monte-Carlo simulation',
  'Moyenne simulée': 'Simulated mean',
  'Écart-type (1σ)': 'Std deviation (1σ)',
  'Intervalle 95 %': '95% interval',
  'Dans ± 1 % de la nominale': 'Within ±1% of nominal',
  'Dans ± 2 %': 'Within ±2%',
  '{samples} tirages à loi uniforme indépendante (R1, R2, VCC). Estimation reproductible : le pire cas exact reste la garantie de conception.':
    '{samples} draws with independent uniform distribution (R1, R2, VCC). Reproducible estimate: exact worst case remains the design guarantee.',
  'Pédagogie': 'Learning',
  'Code couleur des résistances': 'Resistor color code',
  '4 / 5 anneaux': '4 / 5 bands',
  'Résultat en attente': 'Waiting for a result',
  'Vérifiez les valeurs saisies à gauche : le calcul et le schéma se mettent à jour instantanément.':
    'Check the values on the left: the calculation and schematic update instantly.',
  "Cœur de calcul en fractions exactes (BigInt) · arrondi uniquement à l'affichage.":
    'Calculation core uses exact fractions (BigInt) · rounding only at display.',

  // Schéma
  'Schéma du pont diviseur de tension : VCC {vcc}, R1 {r1}, R2 {r2}, Vout {vout}{load}':
    'Voltage divider schematic: VCC {vcc}, R1 {r1}, R2 {r2}, Vout {vout}{load}',
  ', charge {load}': ', load {load}',

  // Historique
  "Fermer l'historique": 'Close history',
  'Mémoire locale': 'Local storage',
  'Historique': 'History',
  'Fermer': 'Close',
  'Aucun calcul enregistré': 'No saved calculations',
  'Utilisez « Enregistrer » dans le calculateur ou « Utiliser » dans la synthèse pour conserver une configuration ici. Les entrées restent sur cet appareil.':
    'Use “Save” in the calculator or “Use” in the synthesis to keep a configuration here. Entries stay on this device.',
  'Recharger': 'Reload',
  'Tout effacer': 'Clear all',
  'Historique effacé.': 'History cleared.',
  'Entrée de l’historique rechargée.': 'History entry reloaded.',
  'Paire R1/R2 chargée dans le calculateur.': 'R1/R2 pair loaded into the calculator.',
  'Calcul enregistré dans l’historique.': 'Calculation saved to history.',
  'Exemple de référence rechargé.': 'Reference example reloaded.',

  // Code couleur
  'Noir': 'Black',
  'Marron': 'Brown',
  'Rouge': 'Red',
  'Orange': 'Orange',
  'Jaune': 'Yellow',
  'Vert': 'Green',
  'Bleu': 'Blue',
  'Violet': 'Violet',
  'Gris': 'Grey',
  'Blanc': 'White',
  'Or': 'Gold',
  'Argent': 'Silver',
  'Aucun anneau': 'No band',
  'Tolérance non spécifiée': 'Tolerance not specified',
  'hors standard': 'non-standard',
  '{label} : valeur hors code normalisé': '{label}: value outside standard code',
  '{label} : {bands}': '{label}: {bands}',
  ', tolérance {color}': ', tolerance {color}',
  '{n} anneaux': '{n} bands',
  'Valeur hors code couleur normalisé à 4 ou 5 anneaux (plus de 3 chiffres significatifs exacts). Les valeurs E6 à E96 standard sont prises en charge.':
    'Value outside the standard 4- or 5-band color code (more than 3 exact significant digits). Standard E6 to E96 values are supported.',

  // Aide
  'Fermer l’aide': 'Close help',
  'Mode aide & pédagogie': 'Help & learning mode',
  'Comprendre le pont diviseur': 'Understanding the voltage divider',
  '1 · Calcul direct': '1 · Direct calculation',
  'Un pont diviseur résistif donne, sans charge :': 'An unloaded resistive voltage divider gives:',
  'Le courant total vaut': 'The total current is',
  "L'impédance de sortie (Thévenin) est": 'The output impedance (Thévenin) is',
  'Avec une charge': 'With a load',
  'branchée en parallèle sur R2, on remplace R2 par': 'connected in parallel with R2, replace R2 with',
  'La tension à vide': 'The no-load voltage',
  'et la chute en charge sont affichées séparément.': 'and the drop under load are displayed separately.',
  '2 · Tolérances & pire cas': '2 · Tolerances & worst case',
  'Le pire cas exact utilise les bornes défavorables : VCC et R2 au minimum, R1 au maximum pour':
    'Exact worst case uses the unfavourable bounds: VCC and R2 at minimum, R1 at maximum for',
  '; VCC et R2 au maximum, R1 au minimum pour': '; VCC and R2 at maximum, R1 at minimum for',
  'L’estimation RSS combine les contributions indépendantes de VCC, R1 et R2 :':
    'The RSS estimate combines independent contributions from VCC, R1 and R2:',
  "C'est une estimation statistique, pas une garantie de borne : le pire cas reste la référence pour la fiabilité.":
    'It is a statistical estimate, not a guaranteed bound: worst case remains the reliability reference.',
  'La simulation Monte-Carlo (10 000 tirages à loi uniforme indépendante sur R1, R2 et VCC) complète l’analyse : intervalle 95 %, écart-type et part des tirages à ±1 % / ±2 % de la tension nominale. Le générateur étant à graine fixe, un même calcul donne toujours le même résultat ; ce n’est pas une garantie de conception.':
    'The Monte-Carlo simulation (10,000 independent uniform draws on R1, R2 and VCC) complements the analysis: 95% interval, standard deviation and share of draws within ±1% / ±2% of nominal voltage. With a fixed-seed generator, the same calculation always gives the same result; it is not a design guarantee.',
  '3 · Synthèse E-series': '3 · E-series synthesis',
  'Pour atteindre une cible, le rapport idéal est': 'To reach a target, the ideal ratio is',
  'L’application teste les paires des séries normalisées CEI 60063 (E6, E12, E24, E48, E96) de 0,1 Ω à 10 MΩ, dans les bornes d’impédance demandées.':
    'Ohmio tests pairs from the IEC 60063 standard series (E6, E12, E24, E48, E96) from 0.1 Ω to 10 MΩ, within the requested impedance bounds.',
  'Le tri « écart pire cas » prend en compte les tolérances séparées R1, R2 et VCC : il privilégie les paires dont la plage':
    'The “worst-case spread” sort accounts for separate R1, R2 and VCC tolerances: it favours pairs whose range',
  'reste la plus proche de la cible. Les paires proportionnelles identiques (1k/2k et 10k/20k) sont regroupées.':
    'stays closest to the target. Identical proportional pairs (1k/2k and 10k/20k) are grouped.',
  'Lecture des colonnes :': 'Reading the columns:',
  '(valeurs centrales, avec la plage pire cas),': '(central values, with worst-case range),',
  'erreur nominale': 'nominal error',
  '(+ au-dessus / − en dessous de la cible),': '(+ above / − below the target),',
  'écart pire cas': 'worst-case spread',
  '(± dû aux tolérances),': '(± due to tolerances),',
  'Le bouton « ? Comprendre » dans les résultats rappelle ces définitions.':
    'The “? Understand” button in the results recalls these definitions.',
  '4 · Courants, puissances & charge': '4 · Currents, power & load',
  'Les puissances dissipées sont': 'Dissipated power is',
  'pour R1 et R2 (et la charge). Le calculateur compare chaque dissipation à la puissance nominale choisie : au-delà de 100 %, la résistance est en surpuissance ; au-delà de 50 %, la marge est signalée comme faible.':
    'for R1 and R2 (and the load). The calculator compares each dissipation with the selected power rating: above 100%, the resistor is overpowered; above 50%, the margin is flagged as low.',
  '5 · Saisies acceptées': '5 · Accepted input formats',
  'Les champs acceptent les notations d’ingénieur :': 'Fields accept engineering notation:',
  '= 4,7 kΩ,': '= 4.7 kΩ,',
  '= 1,2 MΩ,': '= 1.2 MΩ,',
  '= 4,7 Ω,': '= 4.7 Ω,',
  '= 0,47 Ω,': '= 0.47 Ω,',
  '= 470 µΩ,': '= 470 µΩ,',
  'virgule ou point, notation scientifique': 'comma or dot, scientific notation',
  'Suffixes : p, n, µ/u, m, k/K, M, G, T.': 'Suffixes: p, n, µ/u, m, k/K, M, G, T.',
  '6 · Précision & fiabilité': '6 · Precision & reliability',
  'Tous les calculs du cœur sont effectués en fractions rationnelles exactes avec':
    'All core calculations use exact rational fractions with',
  ': aucune erreur binaire d’arrondi n’est introduite avant l’affichage. Le nombre de chiffres significatifs affichés se règle en haut de page.':
    ': no binary rounding error is introduced before display. The number of displayed significant digits is set at the top of the page.',
  "L'application fonctionne hors-ligne après installation (PWA) sur PC et mobile. Les préférences, l'historique et les calculs restent stockés localement ; le lien de partage encode l'état complet dans l'URL.":
    'Ohmio works offline after installation (PWA) on desktop and mobile. Preferences, history and calculations stay stored locally; the share link encodes the full state in the URL.',
  'J’ai compris': 'Got it',
  "J'ai compris": 'Got it',

  // Export CSV
  'Ohmio — résultat exact du pont diviseur': 'Ohmio — exact voltage divider result',
  'Date': 'Date',
  'VCC saisi': 'VCC entered',
  'R1 saisi': 'R1 entered',
  'R2 saisi': 'R2 entered',
  'Rload saisi': 'Rload entered',
  'Grandeur': 'Quantity',
  'Valeur': 'Value',
  'Unité': 'Unit',
  'Vout à vide (Vth)': 'No-load Vout (Vth)',
  'Vout min (pire cas)': 'Min Vout (worst case)',
  'Vout max (pire cas)': 'Max Vout (worst case)',
  'Étendue pire cas': 'Worst-case span',
  'Incertitude demi-étendue': 'Half-span uncertainty',
  'Étendue relative': 'Relative span',
  'Puissance R1': 'R1 power',
  'Puissance R2': 'R2 power',
  'Puissance charge': 'Load power',
  'Ohmio — synthèse de pont diviseur (séries normalisées)': 'Ohmio — voltage divider synthesis (standard series)',
  'Vout cible': 'Target Vout',
  'Série': 'Series',
  'R totale min': 'Min total R',
  'R totale max': 'Max total R',
  'Tri': 'Sort',
  'Rang': 'Rank',
  'R1 (Ω)': 'R1 (Ω)',
  'R2 (Ω)': 'R2 (Ω)',
  'R1+R2 (Ω)': 'R1+R2 (Ω)',
  'Vout nominale (V)': 'Nominal Vout (V)',
  'Vout min pire cas (V)': 'Min worst-case Vout (V)',
  'Vout max pire cas (V)': 'Max worst-case Vout (V)',
  'Erreur nominale (%)': 'Nominal error (%)',
  'Écart pire cas (%)': 'Worst-case spread (%)',
  'Impédance sortie Rth (Ω)': 'Output impedance Rth (Ω)',
  'Courant total (A)': 'Total current (A)',
  'Puissance totale (W)': 'Total power (W)',

  // Toasts de partage
  'Lien de partage copié dans le presse-papiers.': 'Share link copied to clipboard.',
  'Lien de partage copié.': 'Share link copied.',
  'Copie impossible : lien ajouté à la barre d’adresse.': 'Copy failed: link added to the address bar.',
  'Lien ajouté à la barre d’adresse.': 'Link added to the address bar.',
  'Ohmio — calculateur exact de pont diviseur de tension : Vout, tolérances pire cas, charge, puissances et synthèse E-series. Hors-ligne, pour PC et mobile.':
    'Ohmio — exact voltage divider calculator: Vout, worst-case tolerances, load, power and E-series synthesis. Offline, for desktop and mobile.',
  // Compléments i18n
  "Fermer l'aide": "Close help",
  "± {value} % (hors standard)": "± {value} % (non-standard)",
  "Argent (×0,01)": "Silver (×0.01)",
  "Or (×0,1)": "Gold (×0.1)",
  "Or (repère)": "Gold (marker)",
  "0,125 W": "0.125 W",
  "0,25 W": "0.25 W",
  "0,5 W": "0.5 W",
  "1 W": "1 W",
  "2 W": "2 W",
  "Navigation principale": "Main navigation",
  "VCC doit être strictement positif": "VCC must be strictly positive",
  "VCC doit être positif ou nul": "VCC must be zero or positive",
  "VCC doit être inférieur à 100 %": "VCC must be less than 100%",
  "VCC doit être inférieur ou égal à 100 %": "VCC must be at most 100%",
  "R1 doit être strictement positif": "R1 must be strictly positive",
  "R1 doit être positif ou nul": "R1 must be zero or positive",
  "R1 doit être inférieur à 100 %": "R1 must be less than 100%",
  "R1 doit être inférieur ou égal à 100 %": "R1 must be at most 100%",
  "R2 doit être strictement positif": "R2 must be strictly positive",
  "R2 doit être positif ou nul": "R2 must be zero or positive",
  "R2 doit être inférieur à 100 %": "R2 must be less than 100%",
  "R2 doit être inférieur ou égal à 100 %": "R2 must be at most 100%",
  "Rload doit être strictement positif": "Rload must be strictly positive",
  "Rload doit être positif ou nul": "Rload must be zero or positive",
  "Rload doit être inférieur à 100 %": "Rload must be less than 100%",
  "Rload doit être inférieur ou égal à 100 %": "Rload must be at most 100%",
  "Tolérance R1 doit être strictement positif": "Tolerance R1 must be strictly positive",
  "Tolérance R1 doit être positif ou nul": "Tolerance R1 must be zero or positive",
  "Tolérance R1 doit être inférieur à 100 %": "Tolerance R1 must be less than 100%",
  "Tolérance R1 doit être inférieur ou égal à 100 %": "Tolerance R1 must be at most 100%",
  "Tolérance R2 doit être strictement positif": "Tolerance R2 must be strictly positive",
  "Tolérance R2 doit être positif ou nul": "Tolerance R2 must be zero or positive",
  "Tolérance R2 doit être inférieur à 100 %": "Tolerance R2 must be less than 100%",
  "Tolérance R2 doit être inférieur ou égal à 100 %": "Tolerance R2 must be at most 100%",
  "Tolérance VCC doit être strictement positif": "Tolerance VCC must be strictly positive",
  "Tolérance VCC doit être positif ou nul": "Tolerance VCC must be zero or positive",
  "Tolérance VCC doit être inférieur à 100 %": "Tolerance VCC must be less than 100%",
  "Tolérance VCC doit être inférieur ou égal à 100 %": "Tolerance VCC must be at most 100%",
  "Trouver R1 et R2": "Find R1 and R2",
  "Plus d’informations : {title}": "More information: {title}",
  "Séries normalisées CEI 60063": "IEC 60063 standard series",
  "Plage d’impédance totale": "Total impedance range",
  "R1 — résistance du haut": "R1 — upper resistor",
  "R2 — résistance du bas": "R2 — lower resistor",
  "Tension qui alimente le pont diviseur. La sortie Vout reste toujours inférieure à VCC.": "Voltage supplying the divider. Vout is always lower than VCC.",
  "Exemples : 5 V (USB), 3,7 V (batterie Li-ion), 12 V ou 24 V. La valeur doit être strictement positive.": "Examples: 5 V (USB), 3.7 V (Li-ion battery), 12 V or 24 V. The value must be strictly positive.",
  "Tension que vous voulez obtenir entre Vout et la masse (GND).": "Voltage you want between Vout and ground (GND).",
  "Elle doit être strictement inférieure à VCC. Ohmio propose les couples R1/R2 normalisés qui s’en approchent le mieux, tolérances comprises.": "It must be strictly lower than VCC. Ohmio suggests standard R1/R2 pairs that come closest, accounting for tolerances.",
  "La CEI 60063 (IEC 60063) définit les séries E de valeurs préférées pour les composants passifs : E6, E12, E24, E48 et E96. Ce sont les valeurs disponibles dans le commerce.": "IEC 60063 defines the E-series of preferred values for passive components: E6, E12, E24, E48 and E96. These are the values available off the shelf.",
  "Plus la série est fine, plus les valeurs sont rapprochées : E6 ≈ 20 %, E12 ≈ 10 %, E24 ≈ 5 %, E48 ≈ 2 %, E96 ≈ 1 %. Ce pourcentage est la tolérance typique associée, pas une obligation : vos tolérances réelles se règlent dans Options avancées.": "The finer the series, the closer the values: E6 ≈ 20%, E12 ≈ 10%, E24 ≈ 5%, E48 ≈ 2%, E96 ≈ 1%. This percentage is the typical associated tolerance, not a requirement: set your actual tolerances in Advanced options.",
  "Choisissez E24 ou E96 pour un montage précis, E12 ou E6 pour limiter les références. Toutes les valeurs de 0,1 Ω à 10 MΩ sont prises en compte.": "Choose E24 or E96 for accurate designs, E12 or E6 to limit part variety. All values from 0.1 Ω to 10 MΩ are considered.",
  "Écart maximal autour de la valeur nominale, en pourcentage. Une résistance de 10 kΩ à ±5 % peut valoir entre 9,5 kΩ et 10,5 kΩ.": "Maximum deviation from the nominal value, in percent. A 10 kΩ resistor at ±5% can be between 9.5 kΩ and 10.5 kΩ.",
  "Cette tolérance est utilisée pour le pire cas exact, l’estimation RSS et le Monte-Carlo. Mettez 0 pour une résistance idéale.": "This tolerance is used for exact worst-case, RSS estimation and Monte-Carlo. Use 0 for an ideal resistor.",
  "Variation maximale de l’alimentation en pourcentage (régulation, batterie, bruit). 0 correspond à une source idéale fixe ; maximum 100 %.": "Maximum supply variation in percent (regulation, battery, noise). 0 means an ideal fixed source; maximum 100%.",
  "Résistance branchée entre Vout et la masse, en parallèle sur R2. Elle abaisse la tension de sortie et ajoute un courant de charge.": "Resistor connected between Vout and ground, in parallel with R2. It lowers the output voltage and adds a load current.",
  "Laissez vide pour un pont à vide (sans charge).": "Leave empty for an unloaded divider (no load).",
  "Bornes de l’impédance totale R1 + R2, en ohms. Elles permettent de limiter le courant consommé et de choisir une plage d’impédance adaptée à la source.": "Bounds for total impedance R1 + R2, in ohms. They limit current draw and select an impedance range suited to the source.",
  "Laissez vide pour ne pas imposer de limite.": "Leave empty for no bound.",
  "Résistance du haut, placée entre VCC et Vout. Avec R2, elle fixe le rapport de division.": "Upper resistor, between VCC and Vout. Together with R2 it sets the division ratio.",
  "Résistance du bas, placée entre Vout et la masse (GND). À vide : Vout = VCC × R2 / (R1 + R2).": "Lower resistor, between Vout and ground (GND). Unloaded: Vout = VCC × R2 / (R1 + R2).",
  "Résistance de charge branchée entre Vout et la masse, en parallèle sur R2. Elle abaisse la tension de sortie.": "Load resistor connected between Vout and ground, in parallel with R2. It lowers the output voltage.",
  "Laissez vide si la sortie n’alimente aucune charge.": "Leave empty if the output drives no load.",
  "Puissance maximale que chaque résistance (R1 et R2) peut dissiper sans surchauffe.": "Maximum power each resistor (R1 and R2) can safely dissipate.",
  "Ohmio compare la puissance calculée à cette limite : alerte au-delà de 50 % (marge faible) et au-delà de 100 % (surpuissance).": "Ohmio compares calculated power with this limit: warning above 50% (low margin) and above 100% (overpower).",
  "R1 — haut (VCC)": "R1 — high (VCC)",
  "R2 — bas (GND)": "R2 — low (GND)",
  "Courant de sortie (charge)": "Output current (load)",
  "C’est la tension de sortie calculée avec VCC, R1 et R2 à leur valeur nominale, sans tenir compte des tolérances.": "Output voltage computed with VCC, R1 and R2 at their nominal values, ignoring tolerances.",
  "La ligne « plage … » sous la valeur indique les bornes minimale et maximale que peut atteindre Vout dans le pire cas.": "The “range …” line below the value shows the minimum and maximum bounds Vout can reach in the worst case.",
  "3,30508 V nominale, avec une plage possible de 3,191 V à 3,415 V.": "3.30508 V nominal, with a possible range from 3.191 V to 3.415 V.",
  "C’est l’écart entre la tension obtenue et la tension cible.": "It is the difference between the obtained voltage and the target voltage.",
  "Elle est donnée en pourcentage et en volts. Un signe + signifie que Vout est au-dessus de la cible ; un signe − qu’elle est en dessous. Plus la valeur est proche de 0 %, plus la paire est précise.": "It is given as a percentage and in volts. A + sign means Vout is above the target; a − sign means it is below. The closer the value is to 0%, the more accurate the pair.",
  "+0,15 % (+5,08 mV) : la sortie dépasse la cible de 5,08 mV.": "+0.15% (+5.08 mV): the output exceeds the target by 5.08 mV.",
  "C’est la dispersion maximale autour de Vout lorsque VCC, R1 et R2 varient en même temps dans leurs tolérances.": "It is the maximum spread around Vout when VCC, R1 and R2 vary simultaneously within their tolerances.",
  "C’est une borne garantie, pas une moyenne. « Cible dans la plage » signifie que la tension cible reste atteinte même dans le pire cas ; « cible hors plage » signale le contraire.": "It is a guaranteed bound, not an average. “Target in range” means the target voltage is still met even in the worst case; “target out of range” indicates the opposite.",
  "± 3,50 % : la sortie peut s’écarter de 3,50 % autour de sa valeur nominale.": "±3.50%: the output can deviate by 3.50% from its nominal value.",
  "Les séries CEI 60063 (E6, E12, E24, E48, E96) contiennent les valeurs normalisées disponibles dans le commerce.": "The IEC 60063 series (E6, E12, E24, E48, E96) contain the standard values available off the shelf.",
  "Plus la série est fine, plus les valeurs sont rapprochées : E24 correspond à environ 5 % de tolérance typique, E96 à environ 1 %.": "The finer the series, the closer the values: E24 corresponds to about 5% typical tolerance, E96 to about 1%.",
  "R totale = R1 + R2 contrôle le courant consommé et l’impédance vue par la source. Une valeur faible consomme plus de courant ; une valeur élevée rend la sortie plus sensible à la charge.": "Total R = R1 + R2 controls current draw and the impedance seen by the source. A low value draws more current; a high value makes the output more sensitive to load.",
  "E24 : 193 valeurs de 0,1 Ω à 10 MΩ.": "E24: 193 values from 0.1 Ω to 10 MΩ.",
  "Courant et puissance": "Current and power",
  "Le courant total traverse R1 puis se répartit entre R2 et la charge éventuelle.": "The total current flows through R1 and then splits between R2 and the load, if any.",
  "La puissance totale est celle fournie par la source. Vérifiez-la pour dimensionner l’alimentation et choisir des résistances adaptées.": "Total power is the power supplied by the source. Check it to size the supply and choose suitable resistors.",
  "5 V et 20 kΩ : I = 250 µA et P = 1,25 mW.": "5 V and 20 kΩ: I = 250 µA and P = 1.25 mW.",
  "Le menu « Trier par » change uniquement l’ordre d’affichage des paires.": "The “Sort by” menu only changes the display order of the pairs.",
  "« Écart pire cas » place en tête les montages les plus robustes face aux tolérances. « Précision nominale » privilégie l’erreur la plus faible sans tenir compte des tolérances. Les valeurs calculées restent identiques.": "“Worst-case spread” puts the designs most robust to tolerances first. “Nominal accuracy” favours the smallest error regardless of tolerances. Calculated values stay the same.",
  "Pour une conception fiable, commencez par « Écart pire cas ».": "For a reliable design, start with “Worst-case spread”.",
  "Fermer le guide": "Close guide",
  "Comprendre les combinaisons": "Understanding combinations",
  "Chaque indicateur expliqué simplement.": "Each indicator explained simply.",
  "Précédent": "Previous",
  "Étapes du guide": "Guide steps",
  "Étape {n} : {title}": "Step {n}: {title}",
  "Suivant": "Next",
};

/**
 * Traduit un message. En français, la clé sert de texte avec interpolation des
 * paramètres `{nom}`. En anglais, la traduction de la clé est utilisée (repli
 * sur la clé française si absente).
 */
export function t(message: string, params?: Record<string, string | number>): string {
  const template = i18nState.locale === 'en' ? (EN[message] ?? message) : message;
  if (!params) return template;
  let out = template;
  for (const [name, value] of Object.entries(params)) {
    out = out.split(`{${name}}`).join(String(value));
  }
  return out;
}

export function isLocale(value: unknown): value is Locale {
  return value === 'fr' || value === 'en';
}

export function setLocale(locale: Locale): void {
  i18nState.locale = locale;
}

export function toggleLocale(): void {
  i18nState.locale = i18nState.locale === 'fr' ? 'en' : 'fr';
}

export function localeTag(): string {
  return i18nState.locale === 'en' ? 'en-US' : 'fr-FR';
}

export function decimalSeparator(): string {
  return i18nState.locale === 'en' ? '.' : ',';
}

/** Convertit le point décimal interne vers le séparateur de la langue active. */
export function localizeDecimal(text: string): string {
  return decimalSeparator() === ',' ? text.replace('.', ',') : text;
}
