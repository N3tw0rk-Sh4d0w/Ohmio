import type { DividerResult } from './divider';
import { i18nState, localeTag, localizeDecimal, t } from './i18n.svelte';
import { formatSignificant, type Rational } from './rational';
import type { SynthesisCandidate } from './synthesis';

function csvDelimiter(): string {
  return i18nState.locale === 'en' ? ',' : ';';
}

function csvCell(value: string | number, delimiter: string): string {
  const text = String(value);
  if (text.includes(delimiter) || /["\r\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

export function downloadCSV(filename: string, rows: Array<Array<string | number>>): void {
  const delimiter = csvDelimiter();
  const content =
    '\uFEFF' + rows.map((row) => row.map((cell) => csvCell(cell, delimiter)).join(delimiter)).join('\r\n');
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function csvNumber(value: Rational, significant = 12): string {
  return localizeDecimal(formatSignificant(value, significant));
}

function csvFixed(value: number, decimals: number): string {
  return localizeDecimal(value.toFixed(decimals));
}

function timestamp(): string {
  const now = new Date();
  const pad = (n: number): string => String(n).padStart(2, '0');
  return `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}`;
}

export function exportDividerCSV(
  result: DividerResult,
  rawInputs: { vcc: string; r1: string; r2: string; rload: string; tolR1: string; tolR2: string; tolVcc: string },
): void {
  const rows: Array<Array<string | number>> = [
    [t('Ohmio — résultat exact du pont diviseur')],
    [t('Date'), new Date().toLocaleString(localeTag())],
    [t('VCC saisi'), rawInputs.vcc, 'V'],
    [t('R1 saisi'), rawInputs.r1, 'Ω'],
    [t('R2 saisi'), rawInputs.r2, 'Ω'],
    [t('Rload saisi'), rawInputs.rload || '∞', 'Ω'],
    [t('Tolérance R1'), rawInputs.tolR1 || '0', '%'],
    [t('Tolérance R2'), rawInputs.tolR2 || '0', '%'],
    [t('Tolérance VCC'), rawInputs.tolVcc || '0', '%'],
    [],
    [t('Grandeur'), t('Valeur'), t('Unité')],
    [t('Vout nominale'), csvNumber(result.vout), 'V'],
    [t('Vout à vide (Vth)'), csvNumber(result.voutOpen), 'V'],
    [t('Vout min (pire cas)'), csvNumber(result.voutMin), 'V'],
    [t('Vout max (pire cas)'), csvNumber(result.voutMax), 'V'],
    [t('Étendue pire cas'), csvNumber(result.voutSpan), 'V'],
    [t('Incertitude demi-étendue'), csvNumber(result.toleranceHalfPct), '%'],
    [t('Étendue relative'), csvNumber(result.toleranceSpanPct), '%'],
    [t('Estimation RSS'), csvFixed(result.rssHalfPct, 4), '%'],
    [t('Chute en charge'), csvNumber(result.loadDrop), 'V'],
    [t('Courant total'), csvNumber(result.currentTotal), 'A'],
    [t('Courant dans R2'), csvNumber(result.currentR2), 'A'],
    [t('Courant de charge'), csvNumber(result.currentLoad), 'A'],
    [t('Impédance de sortie Rth'), csvNumber(result.rth), 'Ω'],
    [t('Puissance R1'), csvNumber(result.powerR1), 'W'],
    [t('Puissance R2'), csvNumber(result.powerR2), 'W'],
    [t('Puissance charge'), csvNumber(result.powerLoad), 'W'],
    [t('Puissance totale fournie'), csvNumber(result.powerTotal), 'W'],
    [t('Atténuation'), csvFixed(result.attenuationDb, 4), 'dB'],
  ];
  downloadCSV(`ohmio-calcul-${timestamp()}.csv`, rows);
}

export function exportSynthesisCSV(
  results: SynthesisCandidate[],
  meta: {
    vcc: string;
    vout: string;
    series: string;
    rload: string;
    rmin: string;
    rmax: string;
    tolR1: string;
    tolR2: string;
    tolVcc: string;
    sortBy: string;
  },
): void {
  const rows: Array<Array<string | number>> = [
    [t('Ohmio — synthèse de pont diviseur (séries normalisées)')],
    [t('Date'), new Date().toLocaleString(localeTag())],
    ['VCC', meta.vcc, 'V'],
    [t('Vout cible'), meta.vout, 'V'],
    [t('Série'), meta.series],
    [t('Charge'), meta.rload || '∞', 'Ω'],
    [t('R totale min'), meta.rmin || '—', 'Ω'],
    [t('R totale max'), meta.rmax || '—', 'Ω'],
    [t('Tolérance R1'), meta.tolR1 || '0', '%'],
    [t('Tolérance R2'), meta.tolR2 || '0', '%'],
    [t('Tolérance VCC'), meta.tolVcc || '0', '%'],
    [t('Tri'), meta.sortBy === 'worst' ? t('Écart pire cas') : t('Erreur nominale')],
    [],
    [
      t('Rang'),
      t('R1 (Ω)'),
      t('R2 (Ω)'),
      t('R1+R2 (Ω)'),
      t('Vout nominale (V)'),
      t('Vout min pire cas (V)'),
      t('Vout max pire cas (V)'),
      t('Erreur nominale (%)'),
      t('Écart pire cas (%)'),
      t('Impédance sortie Rth (Ω)'),
      t('Courant total (A)'),
      t('Puissance totale (W)'),
    ],
  ];

  results.forEach((c, index) => {
    rows.push([
      index + 1,
      csvNumber(c.r1),
      csvNumber(c.r2),
      csvNumber(c.totalR),
      csvNumber(c.vout),
      csvNumber(c.voutMin),
      csvNumber(c.voutMax),
      csvNumber(c.errorPct),
      csvNumber(c.worstCaseErrorPct),
      csvNumber(c.divider.rth),
      csvNumber(c.currentTotal),
      csvNumber(c.powerTotal),
    ]);
  });

  downloadCSV(`ohmio-synthese-${timestamp()}.csv`, rows);
}
