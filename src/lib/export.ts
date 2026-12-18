import type { DividerResult } from './divider';
import { formatSignificant, type Rational } from './rational';
import type { SynthesisCandidate } from './synthesis';

function csvCell(value: string | number): string {
  const text = String(value);
  if (/[;"\r\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

export function downloadCSV(filename: string, rows: Array<Array<string | number>>): void {
  const content = '\uFEFF' + rows.map((row) => row.map(csvCell).join(';')).join('\r\n');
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
  return formatSignificant(value, significant).replace('.', ',');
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
    ['Ohmio — résultat exact du pont diviseur'],
    ['Date', new Date().toLocaleString('fr-FR')],
    ['VCC saisi', rawInputs.vcc, 'V'],
    ['R1 saisi', rawInputs.r1, 'Ω'],
    ['R2 saisi', rawInputs.r2, 'Ω'],
    ['Rload saisi', rawInputs.rload || '∞', 'Ω'],
    ['Tolérance R1', rawInputs.tolR1 || '0', '%'],
    ['Tolérance R2', rawInputs.tolR2 || '0', '%'],
    ['Tolérance VCC', rawInputs.tolVcc || '0', '%'],
    [],
    ['Grandeur', 'Valeur', 'Unité'],
    ['Vout nominale', csvNumber(result.vout), 'V'],
    ['Vout à vide (Vth)', csvNumber(result.voutOpen), 'V'],
    ['Vout min (pire cas)', csvNumber(result.voutMin), 'V'],
    ['Vout max (pire cas)', csvNumber(result.voutMax), 'V'],
    ['Étendue pire cas', csvNumber(result.voutSpan), 'V'],
    ['Incertitude demi-étendue', csvNumber(result.toleranceHalfPct), '%'],
    ['Étendue relative', csvNumber(result.toleranceSpanPct), '%'],
    ['Estimation RSS', result.rssHalfPct.toFixed(4).replace('.', ','), '%'],
    ['Chute en charge', csvNumber(result.loadDrop), 'V'],
    ['Courant total (R1)', csvNumber(result.currentTotal), 'A'],
    ['Courant dans R2', csvNumber(result.currentR2), 'A'],
    ['Courant de charge', csvNumber(result.currentLoad), 'A'],
    ['Impédance de sortie Rth', csvNumber(result.rth), 'Ω'],
    ['Puissance R1', csvNumber(result.powerR1), 'W'],
    ['Puissance R2', csvNumber(result.powerR2), 'W'],
    ['Puissance charge', csvNumber(result.powerLoad), 'W'],
    ['Puissance totale fournie', csvNumber(result.powerTotal), 'W'],
    ['Atténuation', result.attenuationDb.toFixed(4).replace('.', ','), 'dB'],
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
    ['Ohmio — synthèse de pont diviseur (séries normalisées)'],
    ['Date', new Date().toLocaleString('fr-FR')],
    ['VCC', meta.vcc, 'V'],
    ['Vout cible', meta.vout, 'V'],
    ['Série', meta.series],
    ['Charge', meta.rload || '∞', 'Ω'],
    ['R totale min', meta.rmin || '—', 'Ω'],
    ['R totale max', meta.rmax || '—', 'Ω'],
    ['Tolérance R1', meta.tolR1 || '0', '%'],
    ['Tolérance R2', meta.tolR2 || '0', '%'],
    ['Tolérance VCC', meta.tolVcc || '0', '%'],
    ['Tri', meta.sortBy === 'worst' ? 'Écart pire cas' : 'Erreur nominale'],
    [],
    [
      'Rang',
      'R1 (Ω)',
      'R2 (Ω)',
      'R1+R2 (Ω)',
      'Vout nominale (V)',
      'Vout min pire cas (V)',
      'Vout max pire cas (V)',
      'Erreur nominale (%)',
      'Écart pire cas (%)',
      'Impédance sortie Rth (Ω)',
      'Courant total (A)',
      'Puissance totale (W)',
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
