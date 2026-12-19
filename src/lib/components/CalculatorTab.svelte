<script lang="ts">
  import { appState, resetExample, saveCalcToHistory, showToast } from '../appState.svelte';
  import { calculateDivider, type DividerResult } from '../divider';
  import { parseEngineering, parsePercent, percentOf } from '../engineering';
  import { exportDividerCSV } from '../export';
  import { localeTag, localizeDecimal, t } from '../i18n.svelte';
  import {
    displayFixed,
    displayNumber,
    displayNumberSI,
    displaySI,
  } from '../format';
  import { monteCarloDivider } from '../monteCarlo';
  import { div, HUNDRED, sub, toNumber, type Rational, ZERO } from '../rational';
  import {
    helpPowerRating,
    helpR1,
    helpR2,
    helpRload,
    helpToleranceR1,
    helpToleranceR2,
    helpToleranceVcc,
    helpVcc,
  } from '../helpContent';
  import InfoTip from './InfoTip.svelte';
  import NumberField from './NumberField.svelte';
  import ResistorCode from './ResistorCode.svelte';
  import Schematic from './Schematic.svelte';

  type CalcField = 'vcc' | 'r1' | 'r2' | 'rload' | 'tolR1' | 'tolR2' | 'tolVcc';

  const PRESETS = [
    { value: '3.3', label: '3,3 V', title: 'Logique 3,3 V' },
    { value: '3.7', label: '3,7 V · Li-ion', title: 'Batterie Li-ion' },
    { value: '5', label: '5 V', title: 'Logique 5 V / USB' },
    { value: '9', label: '9 V', title: '9 V' },
    { value: '12', label: '12 V', title: '12 V' },
    { value: '24', label: '24 V', title: '24 V' },
  ];

  const POWER_RATING_LABELS: Record<string, string> = {
    '0.125': '0,125 W',
    '0.25': '0,25 W',
    '0.5': '0,5 W',
    '1': '1 W',
    '2': '2 W',
  };

  const calcState = $derived.by(() => {
    const errors: Partial<Record<CalcField, string>> = {};

    // VCC
    const vccRaw = appState.vcc.trim();
    const vcc = parseEngineering(vccRaw);
    if (!vccRaw) errors.vcc = t('Entrez une tension.');
    else if (!vcc) errors.vcc = t('Saisie invalide (ex. : 5 ou 3,3).');
    else if (vcc.n <= 0n) errors.vcc = t('Doit être strictement positive.');

    // R1 / R2
    const r1Raw = appState.calc.r1.trim();
    const r1 = parseEngineering(r1Raw);
    if (!r1Raw) errors.r1 = t('Entrez une résistance.');
    else if (!r1) errors.r1 = t('Saisie invalide (ex. : 4k7, 10k).');
    else if (r1.n <= 0n) errors.r1 = t('Doit être strictement positive.');

    const r2Raw = appState.calc.r2.trim();
    const r2 = parseEngineering(r2Raw);
    if (!r2Raw) errors.r2 = t('Entrez une résistance.');
    else if (!r2) errors.r2 = t('Saisie invalide (ex. : 10k, 1M).');
    else if (r2.n <= 0n) errors.r2 = t('Doit être strictement positive.');

    // Charge facultative
    const rloadRaw = appState.rload.trim();
    const rload: Rational | null = rloadRaw ? parseEngineering(rloadRaw) : null;
    if (rloadRaw) {
      if (!rload) errors.rload = t('Saisie invalide (ex. : 10k).');
      else if (rload.n <= 0n) errors.rload = t('Doit être strictement positive.');
    }

    // Tolérances
    function parseTolerance(
      raw: string,
      key: CalcField,
      maxStrict: boolean,
    ): Rational | null {
      const clean = raw.trim();
      if (!clean) return { n: 0n, d: 1n };
      const val = parsePercent(clean);
      if (!val) {
        errors[key] = t('Saisie invalide (ex. : 5 ou 0,1).');
        return null;
      }
      if (val.n < 0n) {
        errors[key] = t('Doit être positif ou nul.');
        return null;
      }
      const limit = maxStrict ? val.n < HUNDRED.n * val.d : val.n <= HUNDRED.n * val.d;
      if (!limit) {
        errors[key] = maxStrict ? t('Doit être inférieur à 100 %.') : t('Doit être inférieur ou égal à 100 %.');
        return null;
      }
      return val;
    }

    const tolR1 = parseTolerance(appState.calc.tolR1, 'tolR1', true);
    const tolR2 = parseTolerance(appState.calc.tolR2, 'tolR2', true);
    const tolVcc = parseTolerance(appState.calc.tolVcc, 'tolVcc', false);

    // Puissance nominale (liste fixe)
    const powerRating = parseEngineering(appState.calc.powerRating);

    const hasErrors = Object.keys(errors).length > 0;
    let result: DividerResult | null = null;
    let errorMessage: string | null = null;

    if (hasErrors) {
      errorMessage = t('Corrigez les champs signalés pour obtenir le résultat.');
    } else if (vcc && r1 && r2 && tolR1 && tolR2 && tolVcc && powerRating) {
      try {
        result = calculateDivider({ vcc, r1, r2, rload, tolR1Pct: tolR1, tolR2Pct: tolR2, tolVccPct: tolVcc });
      } catch (error) {
        errorMessage = error instanceof Error ? t(error.message) : t('Erreur de calcul.');
      }
    } else {
      errorMessage = t('Paramètres incomplets.');
    }

    return {
      errors,
      result,
      powerRating,
      errorMessage,
      tolR1Pct: tolR1,
      tolR2Pct: tolR2,
      tolVccPct: tolVcc,
    };
  });

  let advancedOpen = $state(false);

  const advancedError = $derived(
    Boolean(
      calcState.errors.tolR1 ||
        calcState.errors.tolR2 ||
        calcState.errors.tolVcc ||
        calcState.errors.rload,
    ),
  );

  const advancedSummary = $derived.by(() => {
    const tolR1 = appState.calc.tolR1.trim() || '0';
    const tolR2 = appState.calc.tolR2.trim() || '0';
    const tolVcc = appState.calc.tolVcc.trim() || '0';
    const load = appState.rload.trim();
    const rawRating = appState.calc.powerRating.trim();
    const norm = (raw: string): string => localizeDecimal(raw.replace(',', '.'));
    const ratingKey = POWER_RATING_LABELS[rawRating];
    const rating = ratingKey ? t(ratingKey) : `${norm(rawRating || '0.25')} W`;
    const loadPart = load ? t('charge {load} Ω', { load: norm(load) }) : t('sans charge');
    return `Tol. ${norm(tolR1)} % / ${norm(tolR2)} % · VCC ${norm(tolVcc)} % · ${loadPart} · ${rating}`;
  });

  const view = $derived.by(() => {
    const res = calcState.result;
    const rating = calcState.powerRating;
    if (!res || !rating) return null;

    const p = appState.precision;
    const compact = Math.min(p, 5);

    const usageR1 = percentOf(res.powerR1, rating);
    const usageR2 = percentOf(res.powerR2, rating);
    const usageR1Num = toNumber(usageR1);
    const usageR2Num = toNumber(usageR2);

    const statusOf = (usage: number): 'ok' | 'warn' | 'danger' =>
      usage > 100 ? 'danger' : usage > 50 ? 'warn' : 'ok';

    const usageText = (usage: number): string => {
      const decimals = usage > 0 && usage < 1 ? 3 : usage < 10 ? 2 : 1;
      return t('{usage} % de {rating}', { usage: displayNumber(usage, decimals), rating: displaySI(rating, 'W', 4) });
    };

    const powerRows: Array<{
      label: string;
      value: string;
      usagePct?: number;
      usageText?: string;
      status?: 'ok' | 'warn' | 'danger';
    }> = [
      {
        label: 'R1',
        value: displaySI(res.powerR1, 'W', p),
        usagePct: Math.max(0, Math.min(100, usageR1Num)),
        usageText: usageText(usageR1Num),
        status: statusOf(usageR1Num),
      },
      {
        label: 'R2',
        value: displaySI(res.powerR2, 'W', p),
        usagePct: Math.max(0, Math.min(100, usageR2Num)),
        usageText: usageText(usageR2Num),
        status: statusOf(usageR2Num),
      },
    ];
    if (res.rload) {
      powerRows.push({ label: t('Charge'), value: displaySI(res.powerLoad, 'W', p) });
    }

    let powerAlert: { level: 'warn' | 'danger'; text: string } | null = null;
    const worstR1 = usageR1Num >= usageR2Num;
    const worstUsage = worstR1 ? usageR1Num : usageR2Num;
    const worstLabel = worstR1 ? 'R1' : 'R2';
    if (worstUsage > 100) {
      powerAlert = {
        level: 'danger',
        text: t('Puissance nominale dépassée sur {label} : choisissez une résistance de puissance supérieure.', { label: worstLabel }),
      };
    } else if (worstUsage > 50) {
      powerAlert = {
        level: 'warn',
        text: t('Marge faible sur {label} : plus de 50 % de la puissance nominale utilisée.', { label: worstLabel }),
      };
    }

    const nomPos =
      res.voutSpan.n === 0n
        ? 50
        : Math.min(100, Math.max(0, toNumber(div(sub(res.vout, res.voutMin), res.voutSpan)) * 100));

    const contribDecimals = (value: number): number => (value > 0 && value < 0.1 ? 3 : 2);

    const mc = monteCarloDivider({
      vcc: res.vcc,
      r1: res.r1,
      r2: res.r2,
      rload: res.rload,
      tolR1Pct: calcState.tolR1Pct ?? ZERO,
      tolR2Pct: calcState.tolR2Pct ?? ZERO,
      tolVccPct: calcState.tolVccPct ?? ZERO,
      samples: 10_000,
    });
    const mcStdPct = mc.nominal > 0 ? (mc.std / mc.nominal) * 100 : 0;
    const mcDecimals = Math.max(2, Math.min(6, 3 - Math.floor(Math.log10(mc.nominal))));

    return {
      vout: displaySI(res.vout, 'V', p),
      voutMin: displaySI(res.voutMin, 'V', p),
      voutMax: displaySI(res.voutMax, 'V', p),
      voutOpen: displaySI(res.voutOpen, 'V', p),
      voutSchematic: displaySI(res.vout, 'V', compact),
      vccSchematic: displaySI(res.vcc, 'V', compact),
      r1Schematic: displaySI(res.r1, 'Ω', compact),
      r2Schematic: displaySI(res.r2, 'Ω', compact),
      rloadSchematic: res.rload ? displaySI(res.rload, 'Ω', compact) : '—',
      vr1Schematic: displaySI(sub(res.vcc, res.vout), 'V', compact),
      vr2Schematic: displaySI(res.vout, 'V', compact),
      currentTotalSchematic: displaySI(res.currentTotal, 'A', 4),
      currentR2Schematic: displaySI(res.currentR2, 'A', 4),
      currentLoadSchematic: displaySI(res.currentLoad, 'A', 4),
      hasLoad: res.rload !== null,
      tolHalf: displayFixed(res.toleranceHalfPct, 2),
      tolSpan: displayFixed(res.toleranceSpanPct, 2),
      rss: displayNumber(res.rssHalfPct, 2),
      nomPos,
      contribVcc: displayNumber(res.rssContribPct.vcc, contribDecimals(res.rssContribPct.vcc)),
      contribR1: displayNumber(res.rssContribPct.r1, contribDecimals(res.rssContribPct.r1)),
      contribR2: displayNumber(res.rssContribPct.r2, contribDecimals(res.rssContribPct.r2)),
      currentTotal: displaySI(res.currentTotal, 'A', p),
      currentR2: displaySI(res.currentR2, 'A', p),
      currentLoad: displaySI(res.currentLoad, 'A', p),
      rth: displaySI(res.rth, 'Ω', p),
      loadDrop: displaySI(res.loadDrop, 'V', p),
      attenuation: `${displayNumber(res.attenuationDb, 2)} dB`.replace('-', '−'),
      powerTotal: displaySI(res.powerTotal, 'W', p),
      powerRows,
      powerAlert,
      mcSamples: mc.samples.toLocaleString(localeTag()),
      mcMean: displayNumberSI(mc.mean, 'V', Math.min(p, 6)),
      mcStdPct: `± ${displayNumber(mcStdPct, mcStdPct > 0 && mcStdPct < 0.01 ? 4 : 2)} %`,
      mcInterval: `${displayNumber(mc.p025, mcDecimals)} V – ${displayNumber(mc.p975, mcDecimals)} V`,
      mcWithin1: `${displayNumber(mc.within1Pct, 1)} %`,
      mcWithin2: `${displayNumber(mc.within2Pct, 1)} %`,
    };
  });

  const schematicProps = $derived({
    vccText: view?.vccSchematic ?? '—',
    r1Text: view?.r1Schematic ?? '—',
    r2Text: view?.r2Schematic ?? '—',
    rloadText: view?.rloadSchematic ?? '—',
    voutText: view?.voutSchematic ?? '—',
    vr1Text: view?.vr1Schematic ?? '—',
    vr2Text: view?.vr2Schematic ?? '—',
    currentTotalText: view?.currentTotalSchematic ?? '—',
    currentR2Text: view?.currentR2Schematic ?? '—',
    currentLoadText: view?.currentLoadSchematic ?? '—',
    hasLoad: view?.hasLoad ?? false,
    valid: !!view,
  });

  function isPresetActive(preset: string): boolean {
    return appState.vcc.trim().replace(',', '.') === preset;
  }

  function handleExportCSV(): void {
    const res = calcState.result;
    if (!res) return;
    exportDividerCSV(res, {
      vcc: appState.vcc,
      r1: appState.calc.r1,
      r2: appState.calc.r2,
      rload: appState.rload,
      tolR1: appState.calc.tolR1,
      tolR2: appState.calc.tolR2,
      tolVcc: appState.calc.tolVcc,
    });
    showToast(t('Export CSV téléchargé.'));
  }

  function handleSaveHistory(): void {
    const res = calcState.result;
    if (!res || !view) return;
    const loadPart = res.rload ? ` · Rload ${displaySI(res.rload, 'Ω', 4)}` : '';
    const subtitle = `VCC ${displaySI(res.vcc, 'V', 4)} · R1 ${displaySI(res.r1, 'Ω', 4)} · R2 ${displaySI(res.r2, 'Ω', 4)}${loadPart}`;
    saveCalcToHistory(`Vout = ${view.vout}`, subtitle);
  }
</script>

<div class="calc-layout">
  <div class="panel-stack">
    <section class="card">
      <div class="card-head">
        <h2>{t('Source & résistances')}</h2>
      </div>

      <div class="field-block">
        <NumberField
          label={t("Tension d'entrée VCC")}
          bind:value={appState.vcc}
          unit="V"
          placeholder="5"
          error={calcState.errors.vcc}
          hint={t('Virgule ou point acceptés · ex. 5, 3.3, 12')}
          info={helpVcc()}
        />
        <div class="preset-row" aria-label={t('Tensions usuelles')}>
          {#each PRESETS as preset}
            <button
              type="button"
              class="chip"
              class:active={isPresetActive(preset.value)}
              title={t(preset.title)}
              onclick={() => (appState.vcc = preset.value)}
            >
              {t(preset.label)}
            </button>
          {/each}
        </div>
      </div>

      <div class="grid-2">
        <NumberField
          label={t('R1 — haut (VCC)')}
          bind:value={appState.calc.r1}
          unit="Ω"
          placeholder="10k"
          error={calcState.errors.r1}
          hint={t('Ex. : 4k7, 10k, 1M')}
          info={helpR1()}
        />
        <NumberField
          label={t('R2 — bas (GND)')}
          bind:value={appState.calc.r2}
          unit="Ω"
          placeholder="10k"
          error={calcState.errors.r2}
          hint={t('Ex. : 4k7, 10k, 1M')}
          info={helpR2()}
        />
      </div>

      <button
        type="button"
        class="disclosure disclosure-in-card"
        aria-expanded={advancedOpen}
        aria-controls="calc-advanced"
        onclick={() => (advancedOpen = !advancedOpen)}
      >
        <span class="disclosure-main">
          <span class="disclosure-chevron" class:open={advancedOpen} aria-hidden="true">
            <svg viewBox="0 0 16 16" width="14" height="14">
              <path
                d="M4 6l4 4 4-4"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </span>
          <span class="disclosure-title">{t('Options avancées')}</span>
          <span class="disclosure-sub">{t('Tolérances, charge, puissance nominale')}</span>
        </span>
        <span class="disclosure-summary" class:danger={advancedError}>
          {advancedError ? t('Valeurs à corriger') : advancedSummary}
        </span>
      </button>

      {#if advancedOpen}
        <div id="calc-advanced" class="advanced-content">
          <div class="grid-3">
            <NumberField
              label={t('Tol. R1')}
              bind:value={appState.calc.tolR1}
              unit="%"
              placeholder="5"
              error={calcState.errors.tolR1}
              info={helpToleranceR1()}
            />
            <NumberField
              label={t('Tol. R2')}
              bind:value={appState.calc.tolR2}
              unit="%"
              placeholder="5"
              error={calcState.errors.tolR2}
              info={helpToleranceR2()}
            />
            <NumberField
              label={t('Tol. VCC')}
              bind:value={appState.calc.tolVcc}
              unit="%"
              placeholder="0"
              error={calcState.errors.tolVcc}
              info={helpToleranceVcc()}
            />
          </div>

          <div class="grid-2">
            <NumberField
              label={t('Résistance de charge Rload')}
              bind:value={appState.rload}
              unit="Ω"
              placeholder={t('∞ (à vide)')}
              error={calcState.errors.rload}
              hint={t('Branchée en parallèle sur R2')}
              info={helpRload()}
            />
            <div class="field">
              <div class="field-label-row">
                <label class="field-label" for="power-rating">{t('Puissance nominale R1 / R2')}</label>
                <InfoTip {...helpPowerRating()} />
              </div>
              <span class="select-wrap">
                <select id="power-rating" bind:value={appState.calc.powerRating}>
                  <option value="0.125">{t('0,125 W (1/8 W)')}</option>
                  <option value="0.25">{t('0,25 W (1/4 W)')}</option>
                  <option value="0.5">{t('0,5 W (1/2 W)')}</option>
                  <option value="1">{t('1 W (1 W)')}</option>
                  <option value="2">{t('2 W (2 W)')}</option>
                </select>
              </span>
              <span class="field-hint">{t('Sert à calculer la marge de dissipation')}</span>
            </div>
          </div>
        </div>
      {/if}
    </section>

    <div class="calc-actions">
      <button type="button" class="btn btn-primary" onclick={handleSaveHistory} disabled={!calcState.result}>
        {t('Enregistrer')}
      </button>
      <button type="button" class="btn btn-ghost" onclick={handleExportCSV} disabled={!calcState.result}>
        {t('Export CSV')}
      </button>
      <button type="button" class="btn btn-ghost" onclick={resetExample}>
        {t('Exemple')}
      </button>
    </div>
  </div>

  <div class="panel-stack">
    {#if calcState.errorMessage}
      <div class="alert alert-error" role="alert">
        <span class="alert-mark">!</span>
        <span>{calcState.errorMessage}</span>
      </div>
    {/if}

    <section class="card result-hero">
      <div class="hero-top">
        <div>
          <p class="eyebrow">{t('Tension de sortie')}</p>
          {#if view}
            <p class="hero-value">{view.vout}</p>
          {:else}
            <p class="hero-value muted">—</p>
          {/if}
        </div>
        {#if view}
          <div class="hero-badges">
            <div class="badge-box">
              <span>{t('Min · pire cas')}</span>
              <strong>{view.voutMin}</strong>
            </div>
            <div class="badge-box">
              <span>{t('Max · pire cas')}</span>
              <strong>{view.voutMax}</strong>
            </div>
          </div>
        {/if}
      </div>

      {#if view}
        <div class="hero-meta">
          <span class="pill">{t('± {value} % pire cas', { value: view.tolHalf })}</span>
          <span class="pill pill-muted">{t('RSS ≈ ± {value} %', { value: view.rss })}</span>
          {#if view.hasLoad}
            <span class="pill pill-teal">{t('À vide : {value}', { value: view.voutOpen })}</span>
          {/if}
        </div>
      {/if}

      <div class="formula-line">
        {#if view?.hasLoad}
          <span>Vout = VCC × (R2 ∥ Rload) / (R1 + R2 ∥ Rload)</span>
        {:else}
          <span>Vout = VCC × R2 / (R1 + R2)</span>
        {/if}
        <span class="formula-note">{t('arithmétique exacte')}</span>
      </div>
    </section>

    <section class="card schematic-card">
      <Schematic {...schematicProps} />
    </section>

    {#if view}
      <div class="stats-grid">
        <section class="card stat-card">
          <p class="stat-title">{t('Tolérances')}</p>
          <div class="range-visual" aria-hidden="true">
            <div class="range-track">
              <div class="range-marker" style={`left:${view.nomPos}%`}></div>
            </div>
            <div class="range-labels">
              <span>{view.voutMin}</span>
              <span class="range-nom">{t('nom.')}</span>
              <span>{view.voutMax}</span>
            </div>
          </div>
          <div class="metric-list">
            <div class="metric">
              <span class="metric-label">{t('Pire cas')}</span>
              <span class="metric-value">± {view.tolHalf} %</span>
            </div>
            <div class="metric">
              <span class="metric-label">{t('Étendue totale')}</span>
              <span class="metric-value">{view.tolSpan} %</span>
            </div>
            <div class="metric">
              <span class="metric-label">{t('Estimation RSS')}</span>
              <span class="metric-value">± {view.rss} %</span>
            </div>
          </div>
          <p class="stat-foot">
            {t('Contributions RSS : VCC {vcc} % · R1 {r1} % · R2 {r2} %', {
              vcc: view.contribVcc,
              r1: view.contribR1,
              r2: view.contribR2,
            })}
          </p>
        </section>

        <section class="card stat-card">
          <p class="stat-title">{t('Courants & impédance')}</p>
          <div class="metric-list">
            <div class="metric">
              <span class="metric-label">{t('Courant total (R1)')}</span>
              <span class="metric-value">{view.currentTotal}</span>
            </div>
            <div class="metric">
              <span class="metric-label">{t('Courant dans R2')}</span>
              <span class="metric-value">{view.currentR2}</span>
            </div>
            <div class="metric">
              <span class="metric-label">{t('Courant de sortie (charge)')}</span>
              <span class="metric-value">{view.currentLoad}</span>
            </div>
            <div class="metric-divider"></div>
            <div class="metric">
              <span class="metric-label">{t('Tension Thévenin Vth (à vide)')}</span>
              <span class="metric-value">{view.voutOpen}</span>
            </div>
            <div class="metric">
              <span class="metric-label">{t('Impédance de sortie Rth')}</span>
              <span class="metric-value">{view.rth}</span>
            </div>
            {#if view.hasLoad}
              <div class="metric">
                <span class="metric-label">{t('Chute en charge')}</span>
                <span class="metric-value">{view.loadDrop}</span>
              </div>
            {/if}
            <div class="metric">
              <span class="metric-label">{t('Atténuation')}</span>
              <span class="metric-value">{view.attenuation}</span>
            </div>
          </div>
        </section>

        <section class="card stat-card">
          <p class="stat-title">{t('Puissances')}</p>
          <div class="power-list">
            {#each view.powerRows as row}
              <div class="power-item">
                <div class="metric">
                  <span class="metric-label">{row.label}</span>
                  <span class="metric-value">{row.value}</span>
                </div>
                {#if row.usagePct !== undefined}
                  <div class="usage-row">
                    <div class="usage-track">
                      <div
                        class="usage-fill"
                        class:ok={row.status === 'ok'}
                        class:warn={row.status === 'warn'}
                        class:danger={row.status === 'danger'}
                        style={`width:${row.usagePct}%`}
                      ></div>
                    </div>
                    <span class="usage-text">{row.usageText}</span>
                  </div>
                {/if}
              </div>
            {/each}
          </div>
          <div class="metric-divider"></div>
          <div class="metric">
            <span class="metric-label">{t('Puissance totale fournie')}</span>
            <span class="metric-value">{view.powerTotal}</span>
          </div>
          {#if view.powerAlert}
            <div class="alert-inline" class:danger={view.powerAlert.level === 'danger'}>
              <span aria-hidden="true">⚠</span>
              <span>{view.powerAlert.text}</span>
            </div>
          {/if}
        </section>

        <section class="card stat-card">
          <p class="stat-title">{t('Simulation Monte-Carlo')}</p>
          <div class="metric-list">
            <div class="metric">
              <span class="metric-label">{t('Moyenne simulée')}</span>
              <span class="metric-value">{view.mcMean}</span>
            </div>
            <div class="metric">
              <span class="metric-label">{t('Écart-type (1σ)')}</span>
              <span class="metric-value">{view.mcStdPct}</span>
            </div>
            <div class="metric-divider"></div>
            <div class="metric">
              <span class="metric-label">{t('Intervalle 95 %')}</span>
              <span class="metric-value">{view.mcInterval}</span>
            </div>
            <div class="metric">
              <span class="metric-label">{t('Dans ± 1 % de la nominale')}</span>
              <span class="metric-value">{view.mcWithin1}</span>
            </div>
            <div class="metric">
              <span class="metric-label">{t('Dans ± 2 %')}</span>
              <span class="metric-value">{view.mcWithin2}</span>
            </div>
          </div>
          <p class="stat-foot">
            {t('{samples} tirages à loi uniforme indépendante (R1, R2, VCC). Estimation reproductible : le pire cas exact reste la garantie de conception.', {
              samples: view.mcSamples,
            })}
          </p>
        </section>
      </div>

      {#if calcState.result}
        <section class="card color-card">
          <div class="card-head">
            <h2>{t('Code couleur des résistances')}</h2>
            <span class="badge-soft">{t('4 / 5 anneaux')}</span>
          </div>
          <div class="resistor-grid">
            <ResistorCode
              label="R1"
              value={calcState.result.r1}
              tolerance={calcState.tolR1Pct}
              precision={Math.min(appState.precision, 6)}
            />
            <ResistorCode
              label="R2"
              value={calcState.result.r2}
              tolerance={calcState.tolR2Pct}
              precision={Math.min(appState.precision, 6)}
            />
          </div>
        </section>
      {/if}
    {:else}
      <section class="card empty-state">
        <p class="empty-title">{t('Résultat en attente')}</p>
        <p>{t('Vérifiez les valeurs saisies à gauche : le calcul et le schéma se mettent à jour instantanément.')}</p>
      </section>
    {/if}
  </div>
</div>
