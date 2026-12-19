<script lang="ts">
  import { resistorBands } from '../colors';
  import { displayNumber, displaySI } from '../format';
  import { t } from '../i18n.svelte';
  import type { Rational } from '../rational';

  interface Props {
    label: string;
    value: Rational;
    tolerance: Rational | null;
    precision?: number;
  }

  let { label, value, tolerance, precision = 6 }: Props = $props();

  const bands = $derived(resistorBands(value, tolerance));
  const positions = $derived.by(() => {
    const count = bands.bands.length;
    if (count === 3) return [50, 70, 90];
    if (count === 4) return [42, 57, 72, 87];
    return [];
  });

  const colorName = (name: string): string => t(name);

  const toleranceText = $derived.by(() => {
    if (bands.tolerancePct === null) return t('Tolérance non spécifiée');
    const decimals = Number.isInteger(bands.tolerancePct) ? 0 : 2;
    const value = displayNumber(bands.tolerancePct, decimals);
    return bands.toleranceStandard
      ? `± ${value} %`
      : t('± {value} % (hors standard)', { value });
  });

  const bandLabel = $derived(
    bands.custom
      ? t('{label} : valeur hors code normalisé', { label })
      : t('{label} : {bands}', {
          label,
          bands: bands.bands.map((b) => colorName(b.name)).join(', '),
        }) +
          (bands.toleranceBand
            ? t(', tolérance {color}', { color: colorName(bands.toleranceBand.name) })
            : ''),
  );
</script>

<div class="resistor-item">
  <div class="resistor-head">
    <span class="resistor-name">{label}</span>
    <span class="resistor-value">{displaySI(value, 'Ω', precision)}</span>
  </div>

  {#if !bands.custom}
    <svg class="resistor-svg" viewBox="0 0 164 46" role="img" aria-label={bandLabel}>
      <line class="lead" x1="0" y1="23" x2="26" y2="23" />
      <line class="lead" x1="134" y1="23" x2="164" y2="23" />
      <rect class="body" x="26" y="12" width="108" height="22" rx="10" />
      {#each bands.bands as band, i}
        <rect
          x={positions[i]}
          y="12"
          width="6"
          height="22"
          fill={band.hex}
          stroke="rgba(0,0,0,0.28)"
          stroke-width="0.6"
        />
      {/each}
      {#if bands.toleranceBand}
        <rect
          x="115"
          y="12"
          width="6"
          height="22"
          fill={bands.toleranceBand.hex}
          stroke="rgba(0,0,0,0.28)"
          stroke-width="0.6"
        />
      {/if}
    </svg>
    <p class="band-names">
      {bands.bands.map((b) => colorName(b.name)).join(' · ')}
      {#if bands.toleranceBand} · {colorName(bands.toleranceBand.name)}{/if}
    </p>
    <p class="band-note">
      {t('{n} anneaux', { n: bands.bands.length + (bands.toleranceBand ? 1 : 0) })} · {toleranceText}
    </p>
  {:else}
    <div class="custom-note">
      {t('Valeur hors code couleur normalisé à 4 ou 5 anneaux (plus de 3 chiffres significatifs exacts). Les valeurs E6 à E96 standard sont prises en charge.')}
    </div>
  {/if}
</div>

<style>
  .resistor-item {
    border: 1px solid var(--border);
    background: var(--surface-2);
    border-radius: 16px;
    padding: 14px 16px;
    min-width: 0;
  }

  .resistor-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 8px;
    margin-bottom: 8px;
  }

  .resistor-name {
    font-size: 11.5px;
    font-weight: 750;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--muted);
  }

  .resistor-value {
    font-size: 15px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }

  .resistor-svg {
    display: block;
    width: 100%;
    max-width: 220px;
    height: auto;
    margin: 4px auto 6px;
  }

  .lead {
    stroke: var(--wire);
    stroke-width: 2.2;
    stroke-linecap: round;
  }

  .body {
    fill: #e8d8b4;
    stroke: #b39c6d;
    stroke-width: 1.5;
  }

  .band-names {
    margin: 0;
    text-align: center;
    font-size: 12px;
    font-weight: 600;
    color: var(--text-soft);
  }

  .band-note {
    margin: 3px 0 0;
    text-align: center;
    font-size: 11.5px;
    color: var(--muted);
  }

  .custom-note {
    font-size: 12.5px;
    color: var(--muted);
    line-height: 1.5;
    padding: 8px 0;
  }
</style>
