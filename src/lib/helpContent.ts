import { t } from './i18n.svelte';

export interface HelpContent {
  title: string;
  paragraphs: string[];
}

export function helpVcc(): HelpContent {
  return {
    title: t("Tension d'entrée VCC"),
    paragraphs: [
      t('Tension qui alimente le pont diviseur. La sortie Vout reste toujours inférieure à VCC.'),
      t('Exemples : 5 V (USB), 3,7 V (batterie Li-ion), 12 V ou 24 V. La valeur doit être strictement positive.'),
    ],
  };
}

export function helpVoutTarget(): HelpContent {
  return {
    title: t('Tension de sortie cible'),
    paragraphs: [
      t('Tension que vous voulez obtenir entre Vout et la masse (GND).'),
      t('Elle doit être strictement inférieure à VCC. Ohmio propose les couples R1/R2 normalisés qui s’en approchent le mieux, tolérances comprises.'),
    ],
  };
}

export function helpSeries(): HelpContent {
  return {
    title: t('Séries normalisées CEI 60063'),
    paragraphs: [
      t('La CEI 60063 (IEC 60063) définit les séries E de valeurs préférées pour les composants passifs : E6, E12, E24, E48 et E96. Ce sont les valeurs disponibles dans le commerce.'),
      t('Plus la série est fine, plus les valeurs sont rapprochées : E6 ≈ 20 %, E12 ≈ 10 %, E24 ≈ 5 %, E48 ≈ 2 %, E96 ≈ 1 %. Ce pourcentage est la tolérance typique associée, pas une obligation : vos tolérances réelles se règlent dans Options avancées.'),
      t('Choisissez E24 ou E96 pour un montage précis, E12 ou E6 pour limiter les références. Toutes les valeurs de 0,1 Ω à 10 MΩ sont prises en compte.'),
    ],
  };
}

export function helpToleranceR1(): HelpContent {
  return {
    title: t('Tolérance R1'),
    paragraphs: [
      t('Écart maximal autour de la valeur nominale, en pourcentage. Une résistance de 10 kΩ à ±5 % peut valoir entre 9,5 kΩ et 10,5 kΩ.'),
      t('Cette tolérance est utilisée pour le pire cas exact, l’estimation RSS et le Monte-Carlo. Mettez 0 pour une résistance idéale.'),
    ],
  };
}

export function helpToleranceR2(): HelpContent {
  return {
    title: t('Tolérance R2'),
    paragraphs: [
      t('Écart maximal autour de la valeur nominale, en pourcentage. Une résistance de 10 kΩ à ±5 % peut valoir entre 9,5 kΩ et 10,5 kΩ.'),
      t('Cette tolérance est utilisée pour le pire cas exact, l’estimation RSS et le Monte-Carlo. Mettez 0 pour une résistance idéale.'),
    ],
  };
}

export function helpToleranceVcc(): HelpContent {
  return {
    title: t('Tolérance VCC'),
    paragraphs: [
      t('Variation maximale de l’alimentation en pourcentage (régulation, batterie, bruit). 0 correspond à une source idéale fixe ; maximum 100 %.'),
    ],
  };
}

export function helpLoad(): HelpContent {
  return {
    title: t('Charge (optionnelle)'),
    paragraphs: [
      t('Résistance branchée entre Vout et la masse, en parallèle sur R2. Elle abaisse la tension de sortie et ajoute un courant de charge.'),
      t('Laissez vide pour un pont à vide (sans charge).'),
    ],
  };
}

export function helpTotalRange(): HelpContent {
  return {
    title: t('Plage d’impédance totale'),
    paragraphs: [
      t('Bornes de l’impédance totale R1 + R2, en ohms. Elles permettent de limiter le courant consommé et de choisir une plage d’impédance adaptée à la source.'),
      t('Laissez vide pour ne pas imposer de limite.'),
    ],
  };
}

export function helpR1(): HelpContent {
  return {
    title: t('R1 — résistance du haut'),
    paragraphs: [
      t('Résistance du haut, placée entre VCC et Vout. Avec R2, elle fixe le rapport de division.'),
    ],
  };
}

export function helpR2(): HelpContent {
  return {
    title: t('R2 — résistance du bas'),
    paragraphs: [
      t('Résistance du bas, placée entre Vout et la masse (GND). À vide : Vout = VCC × R2 / (R1 + R2).'),
    ],
  };
}

export function helpRload(): HelpContent {
  return {
    title: t('Résistance de charge Rload'),
    paragraphs: [
      t('Résistance de charge branchée entre Vout et la masse, en parallèle sur R2. Elle abaisse la tension de sortie.'),
      t('Laissez vide si la sortie n’alimente aucune charge.'),
    ],
  };
}

export function helpPowerRating(): HelpContent {
  return {
    title: t('Puissance nominale R1 / R2'),
    paragraphs: [
      t('Puissance maximale que chaque résistance (R1 et R2) peut dissiper sans surchauffe.'),
      t('Ohmio compare la puissance calculée à cette limite : alerte au-delà de 50 % (marge faible) et au-delà de 100 % (surpuissance).'),
    ],
  };
}
