import { t } from './i18n.svelte';
import type { SeriesName } from './series';
import type { SynthesisSort } from './synthesis';

export type Tab = 'calc' | 'synth';
export type ThemePref = 'auto' | 'light' | 'dark';

export interface CalcState {
  r1: string;
  r2: string;
  tolR1: string;
  tolR2: string;
  tolVcc: string;
  powerRating: string;
}

export interface SynthState {
  vout: string;
  series: SeriesName;
  rmin: string;
  rmax: string;
  tolR1: string;
  tolR2: string;
  tolVcc: string;
  sortBy: SynthesisSort;
}

export interface HistoryEntry {
  id: string;
  createdAt: number;
  title: string;
  subtitle: string;
  vcc: string;
  rload: string;
  calc: CalcState;
}

export const appState = $state({
  tab: 'synth' as Tab,
  theme: 'auto' as ThemePref,
  precision: 6,
  // Paramètres partagés entre les deux onglets
  vcc: '5',
  rload: '',
  calc: {
    r1: '10k',
    r2: '10k',
    tolR1: '5',
    tolR2: '5',
    tolVcc: '0',
    powerRating: '0.25',
  } satisfies CalcState,
  synth: {
    vout: '3.3',
    series: 'E24' as SeriesName,
    rmin: '1k',
    rmax: '100k',
    tolR1: '5',
    tolR2: '5',
    tolVcc: '0',
    sortBy: 'worst' as SynthesisSort,
  } satisfies SynthState,
  history: [] as HistoryEntry[],
  toast: '',
});

let toastTimer: ReturnType<typeof setTimeout> | null = null;
let historyLoaded = false;

export function showToast(message: string): void {
  appState.toast = message;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    appState.toast = '';
  }, 2800);
}

function copyCalcState(source: CalcState): CalcState {
  return {
    r1: source.r1,
    r2: source.r2,
    tolR1: source.tolR1,
    tolR2: source.tolR2,
    tolVcc: source.tolVcc,
    powerRating: source.powerRating,
  };
}

function persistHistory(): void {
  try {
    localStorage.setItem('ohmio-history', JSON.stringify(appState.history.slice(0, 30)));
  } catch {
    // stockage indisponible : l'historique reste en mémoire
  }
}

export function loadHistory(): void {
  if (historyLoaded) return;
  historyLoaded = true;
  try {
    const raw = localStorage.getItem('ohmio-history') ?? localStorage.getItem('diviseur-history');
    if (!raw) return;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return;
    const valid = parsed.filter((entry): entry is HistoryEntry => {
      if (!entry || typeof entry !== 'object') return false;
      const e = entry as Partial<HistoryEntry>;
      return (
        typeof e.id === 'string' &&
        typeof e.createdAt === 'number' &&
        typeof e.title === 'string' &&
        typeof e.subtitle === 'string' &&
        typeof e.vcc === 'string' &&
        typeof e.rload === 'string' &&
        !!e.calc &&
        typeof e.calc.r1 === 'string' &&
        typeof e.calc.r2 === 'string'
      );
    });
    appState.history = valid.slice(0, 30);
  } catch {
    appState.history = [];
  }
}

export function addHistory(entry: Omit<HistoryEntry, 'id' | 'createdAt'>): void {
  const id =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `h-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const newEntry: HistoryEntry = { ...entry, id, createdAt: Date.now() };
  const deduped = appState.history.filter(
    (e) => !(e.title === newEntry.title && e.subtitle === newEntry.subtitle),
  );
  appState.history = [newEntry, ...deduped].slice(0, 30);
  persistHistory();
}

export function clearHistory(): void {
  appState.history = [];
  persistHistory();
  showToast(t('Historique effacé.'));
}

export function restoreHistory(entry: HistoryEntry): void {
  appState.vcc = entry.vcc;
  appState.rload = entry.rload;
  appState.calc.r1 = entry.calc.r1;
  appState.calc.r2 = entry.calc.r2;
  appState.calc.tolR1 = entry.calc.tolR1;
  appState.calc.tolR2 = entry.calc.tolR2;
  appState.calc.tolVcc = entry.calc.tolVcc;
  appState.calc.powerRating = entry.calc.powerRating;
  appState.tab = 'calc';
  showToast(t('Entrée de l’historique rechargée.'));
}

export function applyCandidate(params: {
  r1: string;
  r2: string;
  tolR1: string;
  tolR2: string;
  tolVcc: string;
  title?: string;
  subtitle?: string;
}): void {
  appState.calc.r1 = params.r1;
  appState.calc.r2 = params.r2;
  appState.calc.tolR1 = params.tolR1;
  appState.calc.tolR2 = params.tolR2;
  appState.calc.tolVcc = params.tolVcc;
  appState.tab = 'calc';
  if (params.title) {
    addHistory({
      title: params.title,
      subtitle: params.subtitle ?? '',
      vcc: appState.vcc,
      rload: appState.rload,
      calc: copyCalcState(appState.calc),
    });
  }
  showToast(t('Paire R1/R2 chargée dans le calculateur.'));
}

export function saveCalcToHistory(title: string, subtitle: string): void {
  addHistory({
    title,
    subtitle,
    vcc: appState.vcc,
    rload: appState.rload,
    calc: copyCalcState(appState.calc),
  });
  showToast(t('Calcul enregistré dans l’historique.'));
}

export function resetExample(): void {
  appState.vcc = '5';
  appState.rload = '';
  appState.calc.r1 = '10k';
  appState.calc.r2 = '10k';
  appState.calc.tolR1 = '5';
  appState.calc.tolR2 = '5';
  appState.calc.tolVcc = '0';
  appState.calc.powerRating = '0.25';
  showToast(t('Exemple de référence rechargé.'));
}
