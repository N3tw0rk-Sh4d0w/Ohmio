<script lang="ts">
  import { appState, applyCandidate, showToast } from '../appState.svelte';
  import { parseEngineering, parsePercent } from '../engineering';
  import { exportSynthesisCSV } from '../export';
  import {
    displayFixed,
    displaySignedSI,
    displaySI,
    signedPrefix,
  } from '../format';
  import { cmp, HUNDRED, toNumber, type Rational, ZERO } from '../rational';
  import { SERIES_NAMES, seriesToleranceHint, type SeriesName } from '../series';
  import { synthesize, type SynthesisCandidate, type SynthesisSort } from '../synthesis';
  import NumberField from './NumberField.svelte';

  type SynthField =
    | 'vcc'
    | 'vout'
    | 'rload'
    | 'rmin'
    | 'rmax'
    | 'tolR1'
    | 'tolR2'
    | 'tolVcc';

  const VCC_PRESETS = [
    { value: '3.3', label: '3,3 V', title: 'Logique 3,3 V' },
    { value: '3.7', label: '3,7 V · Li-ion', title: 'Batterie Li-ion' },
    { value: '5', label: '5 V', title: 'Logique 5 V / USB' },
    { value: '9', label: '9 V', title: '9 V' },
    { value: '12', label: '12 V', title: '12 V' },
    { value: '24', label: '24 V', title: '24 V' },
  ];

  const VOUT_PRESETS = ['1.8', '2.5', '3.3'];

  const SERIES_COUNTS: Record<SeriesName, number> = {
    E6: 49,
    E12: 97,
    E24: 193,
    E48: 385,
    E96: 769,
  };

  const synthState = $derived.by(() => {
    const errors: Partial<Record<SynthField, string>> = {};

    const vccRaw = appState.vcc.trim();
    const vcc = parseEngineering(vccRaw);
    if (!vccRaw) errors.vcc = 'Entrez une tension.';
    else if (!vcc) errors.vcc = 'Saisie invalide (ex. : 5 ou 3,3).';
    else if (vcc.n <= 0n) errors.vcc = 'Doit être strictement positive.';

    const voutRaw = appState.synth.vout.trim();
    const vout = parseEngineering(voutRaw);
    if (!voutRaw) errors.vout = 'Entrez une cible.';
    else if (!vout) errors.vout = 'Saisie invalide (ex. : 3,3).';
    else if (vout.n <= 0n) errors.vout = 'Doit être strictement positive.';
    else if (vcc && vcc.n > 0n && cmp(vout, vcc) >= 0) {
      errors.vout = 'Doit être strictement inférieure à VCC.';
    }

    const rloadRaw = appState.rload.trim();
    const rload: Rational | null = rloadRaw ? parseEngineering(rloadRaw) : null;
    if (rloadRaw) {
      if (!rload) errors.rload = 'Saisie invalide (ex. : 10k).';
      else if (rload.n <= 0n) errors.rload = 'Doit être strictement positive.';
    }

    const rminRaw = appState.synth.rmin.trim();
    const rmin: Rational | null = rminRaw ? parseEngineering(rminRaw) : null;
    if (rminRaw) {
      if (!rmin) errors.rmin = 'Saisie invalide.';
      else if (rmin.n <= 0n) errors.rmin = 'Doit être positive.';
    }

    const rmaxRaw = appState.synth.rmax.trim();
    const rmax: Rational | null = rmaxRaw ? parseEngineering(rmaxRaw) : null;
    if (rmaxRaw) {
      if (!rmax) errors.rmax = 'Saisie invalide.';
      else if (rmax.n <= 0n) errors.rmax = 'Doit être positive.';
    }
    if (rmin && rmax && rmin.n > 0n && rmax.n > 0n && cmp(rmin, rmax) > 0) {
      errors.rmax = 'Doit être ≥ R min.';
    }

    function parseTol(
      raw: string,
      key: 'tolR1' | 'tolR2' | 'tolVcc',
      strict: boolean,
    ): Rational | null {
      const clean = raw.trim();
      if (!clean) return ZERO;
      const value = parsePercent(clean);
      if (!value) {
        errors[key] = 'Saisie invalide (ex. : 5).';
        return null;
      }
      if (value.n < 0n) {
        errors[key] = 'Doit être positif ou nul.';
        return null;
      }
      const ok = strict
        ? value.n < HUNDRED.n * value.d
        : value.n <= HUNDRED.n * value.d;
      if (!ok) {
        errors[key] = strict ? 'Doit être inférieur à 100 %.' : 'Maximum 100 %.';
        return null;
      }
      return value;
    }

    const tolR1 = parseTol(appState.synth.tolR1, 'tolR1', true);
    const tolR2 = parseTol(appState.synth.tolR2, 'tolR2', true);
    const tolVcc = parseTol(appState.synth.tolVcc, 'tolVcc', false);

    const hasErrors = Object.keys(errors).length > 0;
    if (hasErrors || !vcc || !vout || !tolR1 || !tolR2 || !tolVcc) {
      return { errors, outcome: null, errorMessage: null as string | null };
    }

    const outcome = synthesize({
      vcc,
      voutTarget: vout,
      series: appState.synth.series,
      rload,
      minTotalR: rmin,
      maxTotalR: rmax,
      tolR1Pct: tolR1,
      tolR2Pct: tolR2,
      tolVccPct: tolVcc,
      sortBy: appState.synth.sortBy,
      limit: 12,
    });

    return {
      errors,
      outcome,
      errorMessage: outcome.ok ? null : outcome.error,
    };
  });

  const results = $derived.by((): SynthesisCandidate[] | null => {
    return synthState.outcome && synthState.outcome.ok ? synthState.outcome.results : null;
  });

  let glossaryOpen = $state(false);
  let advancedOpen = $state(false);

  const advancedError = $derived(
    Boolean(
      synthState.errors.tolR1 ||
        synthState.errors.tolR2 ||
        synthState.errors.tolVcc ||
        synthState.errors.rload ||
        synthState.errors.rmin ||
        synthState.errors.rmax,
    ),
  );

  const advancedSummary = $derived.by(() => {
    const tolR1 = appState.synth.tolR1.trim() || '0';
    const tolR2 = appState.synth.tolR2.trim() || '0';
    const tolVcc = appState.synth.tolVcc.trim() || '0';
    const load = appState.rload.trim();
    const rmin = appState.synth.rmin.trim();
    const rmax = appState.synth.rmax.trim();
    const range = rmin || rmax ? `R ${rmin || '0'} à ${rmax || '∞'} Ω` : 'R sans limite';
    return `Tol. ${tolR1} % / ${tolR2} % · VCC ${tolVcc} % · ${load ? `charge ${load} Ω` : 'sans charge'} · ${range}`;
  });

  function errorClass(c: SynthesisCandidate): 'excellent' | 'good' | 'fair' {
    const value = toNumber(c.absErrorPct);
    if (value <= 0.05) return 'excellent';
    if (value <= 0.5) return 'good';
    return 'fair';
  }

  function errorText(c: SynthesisCandidate): string {
    if (c.absErrorPct.n === 0n) return '0 %';
    const value = toNumber(c.absErrorPct);
    const decimals = value < 0.001 ? 4 : value < 0.01 ? 3 : 2;
    return `${signedPrefix(c.errorPct)}${displayFixed(c.absErrorPct, decimals)} %`;
  }

  function worstCaseText(c: SynthesisCandidate): string {
    if (c.worstCaseErrorPct.n === 0n) return '± 0 %';
    const value = toNumber(c.worstCaseErrorPct);
    const decimals = value < 0.01 ? 4 : value < 1 ? 3 : 2;
    return `± ${displayFixed(c.worstCaseErrorPct, decimals)} %`;
  }

  function handleApply(c: SynthesisCandidate): void {
    const tolR1 = appState.synth.tolR1.trim() || '0';
    const tolR2 = appState.synth.tolR2.trim() || '0';
    const tolVcc = appState.synth.tolVcc.trim() || '0';
    const subtitle = `R1 ${displaySI(c.r1, 'Ω', 5)} · R2 ${displaySI(c.r2, 'Ω', 5)} · ${appState.synth.series} · écart pire cas ${worstCaseText(c)}`;
    applyCandidate({
      r1: c.r1Input.replace('.', ','),
      r2: c.r2Input.replace('.', ','),
      tolR1,
      tolR2,
      tolVcc,
      title: `Cible ${appState.synth.vout.replace('.', ',')} V · VCC ${appState.vcc.replace('.', ',')} V`,
      subtitle,
    });
  }

  function handleExportCSV(): void {
    if (!results) return;
    exportSynthesisCSV(results, {
      vcc: appState.vcc,
      vout: appState.synth.vout,
      series: appState.synth.series,
      rload: appState.rload,
      rmin: appState.synth.rmin,
      rmax: appState.synth.rmax,
      tolR1: appState.synth.tolR1,
      tolR2: appState.synth.tolR2,
      tolVcc: appState.synth.tolVcc,
      sortBy: appState.synth.sortBy,
    });
    showToast('Export CSV téléchargé.');
  }
</script>

<div class="synth-layout">
  <section class="card synth-form-card">
    <div class="card-head">
      <div>
        <p class="eyebrow">Synthèse inverse · fonction principale</p>
        <h2>Trouver R1 et R2 pour une Vout cible</h2>
      </div>
      <span class="badge-soft">CEI 60063</span>
    </div>

    <div class="synth-grid">
      <NumberField
        label="Tension d'entrée VCC"
        bind:value={appState.vcc}
        unit="V"
        placeholder="5"
        error={synthState.errors.vcc}
      />
      <NumberField
        label="Tension de sortie cible"
        bind:value={appState.synth.vout}
        unit="V"
        placeholder="3,3"
        error={synthState.errors.vout}
        hint="Strictement inférieure à VCC"
      />

      <div class="span-2">
        <span class="field-label">Série normalisée</span>
        <div class="series-picker" role="group" aria-label="Série normalisée">
          {#each SERIES_NAMES as s}
            <button
              type="button"
              class:active={appState.synth.series === s}
              aria-pressed={appState.synth.series === s}
              onclick={() => (appState.synth.series = s)}
            >
              {s}
            </button>
          {/each}
        </div>
        <span class="field-hint">
          {seriesToleranceHint(appState.synth.series)} · {SERIES_COUNTS[appState.synth.series]} valeurs de 0,1 Ω à 10 MΩ
        </span>
      </div>
    </div>

    <button
      type="button"
      class="disclosure"
      aria-expanded={advancedOpen}
      aria-controls="synth-advanced"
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
        <span class="disclosure-title">Options avancées</span>
        <span class="disclosure-sub">Tolérances, charge, plage d’impédance</span>
      </span>
      <span class="disclosure-summary" class:danger={advancedError}>
        {advancedError ? 'Valeurs à corriger' : advancedSummary}
      </span>
    </button>

    {#if advancedOpen}
      <div id="synth-advanced" class="advanced-content">
        <div class="synth-grid">
          <NumberField
            label="Tolérance R1"
            bind:value={appState.synth.tolR1}
            unit="%"
            placeholder="5"
            error={synthState.errors.tolR1}
          />
          <NumberField
            label="Tolérance R2"
            bind:value={appState.synth.tolR2}
            unit="%"
            placeholder="5"
            error={synthState.errors.tolR2}
          />
          <NumberField
            label="Tolérance VCC"
            bind:value={appState.synth.tolVcc}
            unit="%"
            placeholder="0"
            error={synthState.errors.tolVcc}
          />
          <NumberField
            label="Charge (optionnelle)"
            bind:value={appState.rload}
            unit="Ω"
            placeholder="∞ (à vide)"
            error={synthState.errors.rload}
            hint="En parallèle sur R2"
          />

          <div class="span-2">
            <NumberField
              label="R totale min (R1 + R2)"
              bind:value={appState.synth.rmin}
              unit="Ω"
              placeholder="1k"
              error={synthState.errors.rmin}
              hint="Vide = sans limite"
            />
          </div>
          <div class="span-2">
            <NumberField
              label="R totale max (R1 + R2)"
              bind:value={appState.synth.rmax}
              unit="Ω"
              placeholder="100k"
              error={synthState.errors.rmax}
              hint="Vide = sans limite"
            />
          </div>
        </div>
      </div>
    {/if}

    <div class="quick-bar">
      <div class="quick-group">
        <span class="quick-label">VCC usuels</span>
        <div class="preset-row">
          {#each VCC_PRESETS as preset}
            <button
              type="button"
              class="chip"
              class:active={appState.vcc.trim().replace(',', '.') === preset.value}
              title={preset.title}
              onclick={() => (appState.vcc = preset.value)}
            >
              {preset.label}
            </button>
          {/each}
        </div>
      </div>
      <div class="quick-group">
        <span class="quick-label">Sorties usuelles</span>
        <div class="preset-row">
          {#each VOUT_PRESETS as preset}
            <button
              type="button"
              class="chip"
              class:active={appState.synth.vout.trim().replace(',', '.') === preset}
              title={`Remplit la tension cible avec ${preset.replace('.', ',')} V`}
              onclick={() => (appState.synth.vout = preset)}
            >
              {preset.replace('.', ',')} V
            </button>
          {/each}
        </div>
      </div>
    </div>
  </section>

  <section class="card results-card">
    <div class="results-head">
      <div>
        <p class="eyebrow">
          {appState.synth.sortBy === 'worst'
            ? 'Classées par écart pire cas (tolérances comprises)'
            : 'Classées par précision nominale'}
        </p>
        <div class="results-title-row">
          <h2>Combinaisons proposées</h2>
          <button
            type="button"
            class="info-toggle"
            class:active={glossaryOpen}
            aria-expanded={glossaryOpen}
            aria-controls="synthesis-glossary"
            title="Que signifient Vout nominale, erreur nominale et écart pire cas ?"
            onclick={() => (glossaryOpen = !glossaryOpen)}
          >
            <span class="info-mark" aria-hidden="true">?</span>
            <span>Comprendre</span>
            <span class="sr-only"> les colonnes et le classement</span>
          </button>
        </div>
      </div>
      <div class="results-tools">
        <label class="sort-control">
          <span>Trier par</span>
          <span class="select-wrap compact">
            <select bind:value={appState.synth.sortBy} aria-label="Critère de tri">
              <option value={'worst' as SynthesisSort}>Écart pire cas</option>
              <option value={'nominal' as SynthesisSort}>Précision nominale</option>
            </select>
          </span>
        </label>
        {#if results && results.length > 0}
          <button type="button" class="btn btn-ghost btn-small" onclick={handleExportCSV}>
            CSV
          </button>
        {/if}
      </div>
    </div>

    {#if glossaryOpen}
      <div id="synthesis-glossary" class="glossary-panel">
        <p class="glossary-title">Guide de lecture des combinaisons</p>
        <dl class="glossary-grid">
          <div class="glossary-item">
            <dt>Vout nominale</dt>
            <dd>
              Tension obtenue avec les valeurs centrales de VCC, R1 et R2, sans tenir compte des
              tolérances. La ligne « plage … » donne les bornes min et max exactes en pire cas.
            </dd>
          </div>
          <div class="glossary-item">
            <dt>Erreur nominale</dt>
            <dd>
              Écart en pourcentage entre Vout nominale et la tension cible : <strong>+</strong> si la
              sortie est au-dessus de la cible, <strong>−</strong> si elle est en dessous. Le nombre en
              volts est l'écart absolu correspondant.
            </dd>
          </div>
          <div class="glossary-item">
            <dt>Écart pire cas</dt>
            <dd>
              Dispersion maximale ± en % autour de Vout nominale lorsque VCC, R1 et R2 varient en même
              temps dans leurs tolérances. « Cible dans la plage » signifie que la cible reste atteinte
              même dans le pire cas ; « cible hors plage » signale le contraire.
            </dd>
          </div>
          <div class="glossary-item">
            <dt>Classement</dt>
            <dd>
              <strong>Écart pire cas</strong> classe les paires par dispersion minimale ;
              <strong>Précision nominale</strong> les classe par plus petite erreur sans tolérances.
              Le tri change l'ordre d'affichage, pas les valeurs calculées.
            </dd>
          </div>
          <div class="glossary-item">
            <dt>Séries E et impédance</dt>
            <dd>
              Les séries CEI 60063 (E6 à E96) limitent les valeurs normalisées disponibles. R totale
              = R1 + R2 sert à respecter la plage d'impédance demandée et à limiter le courant.
            </dd>
          </div>
          <div class="glossary-item">
            <dt>Courant total et puissance totale</dt>
            <dd>
              I total = VCC / (R1 + R2) traverse le pont ; P totale = VCC × I total est la puissance
              fournie par la source. À vérifier pour dimensionner les résistances et l'alimentation.
            </dd>
          </div>
        </dl>
      </div>
    {/if}

    {#if results}
      <div class="result-count">
        <span class="badge-soft">{results.length} paire{results.length > 1 ? 's' : ''} · {appState.synth.series}</span>
        <span class="result-count-note">
          {appState.synth.sortBy === 'worst'
            ? 'La dispersion liée aux tolérances R1, R2 et VCC est prise en compte dans le classement.'
            : 'Tri sur l’erreur nominale ; la colonne « pire cas » montre la dispersion avec tolérances.'}
        </span>
      </div>
    {/if}

    {#if results && results.length > 0}
      <div class="table-wrap">
        <table class="results-table">
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col" title="Résistance du haut, reliée à VCC">R1</th>
              <th scope="col" title="Résistance du bas, reliée à GND">R2</th>
              <th scope="col" title="Tension de sortie avec les valeurs centrales ; la plage indique les bornes pire cas">Vout nominale</th>
              <th scope="col" title="Écart entre Vout nominale et la tension cible (en % et en volts)">Erreur nominale</th>
              <th scope="col" title="Dispersion maximale ± due aux tolérances R1, R2 et VCC">Écart pire cas</th>
              <th scope="col" title="Courant total dans le pont : I = VCC / (R1 + R2)">I total</th>
              <th scope="col" title="Puissance totale fournie par la source : P = VCC × I">P totale</th>
              <th scope="col"><span class="sr-only">Action</span></th>
            </tr>
          </thead>
          <tbody>
            {#each results as c, i (i)}
              <tr>
                <td><span class="rank" class:top={i < 3}>{i + 1}</span></td>
                <td class="num strong">{displaySI(c.r1, 'Ω', appState.precision)}</td>
                <td class="num strong">{displaySI(c.r2, 'Ω', appState.precision)}</td>
                <td class="num">
                  <strong>{displaySI(c.vout, 'V', appState.precision)}</strong>
                  <small>plage {displaySI(c.voutMin, 'V', 4)} – {displaySI(c.voutMax, 'V', 4)}</small>
                </td>
                <td class="num">
                  <span class="error-pill {errorClass(c)}">{errorText(c)}</span>
                  <small>{displaySignedSI(c.errorVolts, 'V', 3)}</small>
                </td>
                <td class="num">
                  <strong>{worstCaseText(c)}</strong>
                  <small class:good-text={c.targetInRange}>
                    {c.targetInRange ? 'cible dans la plage' : 'cible hors plage'}
                  </small>
                </td>
                <td class="num">{displaySI(c.currentTotal, 'A', appState.precision)}</td>
                <td class="num">{displaySI(c.powerTotal, 'W', appState.precision)}</td>
                <td class="action-cell">
                  <button type="button" class="btn btn-primary btn-small" onclick={() => handleApply(c)}>
                    Utiliser
                  </button>
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>

      <div class="results-cards">
        {#each results as c, i (i)}
          <article class="result-card">
            <div class="result-card-head">
              <span class="rank" class:top={i < 3}>{i + 1}</span>
              <div class="result-card-pair">
                <p class="result-pair">
                  <span>R1</span> {displaySI(c.r1, 'Ω', appState.precision)}
                  <span class="pair-sep">·</span>
                  <span>R2</span> {displaySI(c.r2, 'Ω', appState.precision)}
                </p>
                <p class="result-sub">
                  R totale {displaySI(c.totalR, 'Ω', 4)} · {appState.synth.series}
                </p>
              </div>
            </div>

            <div class="result-card-metrics">
              <div class="result-metric wide">
                <span class="result-metric-label" title="Valeurs centrales, sans tolérances ; plage = bornes pire cas">Vout nominale</span>
                <strong>{displaySI(c.vout, 'V', appState.precision)}</strong>
                <small>
                  plage {displaySI(c.voutMin, 'V', 4)} – {displaySI(c.voutMax, 'V', 4)}
                </small>
              </div>
              <div class="result-metric">
                <span class="result-metric-label" title="Écart entre Vout nominale et la cible : + au-dessus, − en dessous">Erreur nominale</span>
                <span class="error-pill {errorClass(c)}">{errorText(c)}</span>
                <small>{displaySignedSI(c.errorVolts, 'V', 3)}</small>
              </div>
              <div class="result-metric">
                <span class="result-metric-label" title="Dispersion maximale ± due aux tolérances R1, R2 et VCC">Écart pire cas</span>
                <strong>{worstCaseText(c)}</strong>
                <small class:good-text={c.targetInRange}>
                  {c.targetInRange ? 'cible dans la plage' : 'cible hors plage'}
                </small>
              </div>
              <div class="result-metric">
                <span class="result-metric-label" title="Courant total dans le pont : I = VCC / (R1 + R2)">Courant total</span>
                <strong>{displaySI(c.currentTotal, 'A', appState.precision)}</strong>
              </div>
              <div class="result-metric">
                <span class="result-metric-label" title="Puissance totale fournie par la source : P = VCC × I">Puissance totale</span>
                <strong>{displaySI(c.powerTotal, 'W', appState.precision)}</strong>
              </div>
            </div>

            <button type="button" class="btn btn-primary result-card-btn" onclick={() => handleApply(c)}>
              Utiliser cette paire
            </button>
          </article>
        {/each}
      </div>

      <p class="table-note">
        Sans charge, les paires proportionnelles (ex. 1k/2k et 10k/20k) sont regroupées pour proposer des
        rapports variés ; la paire retenue est choisie dans la plage d'impédance demandée. La plage
        min–max et l'écart pire cas reposent sur des calculs exacts avec les tolérances R1, R2 et VCC
        séparées. « Utiliser » charge la paire dans le calculateur détaillé et l'ajoute à l'historique.
      </p>
    {:else if synthState.errorMessage}
      <div class="alert alert-error" role="alert">
        <span class="alert-mark">!</span>
        <span>{synthState.errorMessage}</span>
      </div>
    {:else if results && results.length === 0}
      <div class="empty-state">
        <p class="empty-title">Aucune combinaison trouvée</p>
        <p>Élargissez les bornes d'impédance ou choisissez une série plus fine.</p>
      </div>
    {:else}
      <div class="empty-state">
        <p class="empty-title">Synthèse en attente</p>
        <p>Corrigez les champs signalés pour lancer la recherche.</p>
      </div>
    {/if}
  </section>
</div>
