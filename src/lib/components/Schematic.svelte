<script lang="ts">
  import { t } from '../i18n.svelte';

  interface Props {
    vccText: string;
    r1Text: string;
    r2Text: string;
    rloadText: string;
    voutText: string;
    vr1Text: string;
    vr2Text: string;
    currentTotalText: string;
    currentR2Text: string;
    currentLoadText: string;
    hasLoad: boolean;
    valid: boolean;
  }

  let {
    vccText,
    r1Text,
    r2Text,
    rloadText,
    voutText,
    vr1Text,
    vr2Text,
    currentTotalText,
    currentR2Text,
    currentLoadText,
    hasLoad,
    valid,
  }: Props = $props();
</script>

<div class="schematic-wrap">
  <svg
    class="schematic-svg"
    viewBox="0 0 500 372"
    role="img"
    aria-label={t('Schéma du pont diviseur de tension : VCC {vcc}, R1 {r1}, R2 {r2}, Vout {vout}{load}', {
      vcc: vccText,
      r1: r1Text,
      r2: r2Text,
      vout: voutText,
      load: hasLoad ? t(', charge {load}', { load: rloadText }) : '',
    })}
  >
    <!-- Liaison haute -->
    <line class="wire" x1="210" y1="30" x2="210" y2="84" />
    <circle class="terminal" cx="210" cy="25" r="4.5" />
    <text class="label-tag" x="188" y="21" text-anchor="end">VCC</text>
    <text class="label-value" x="188" y="43" text-anchor="end">{vccText}</text>

    <!-- R1 et R2 : boîtiers -->
    <rect class="resistor" x="196" y="84" width="28" height="80" rx="4" />
    <rect class="resistor" x="196" y="236" width="28" height="80" rx="4" />

    <!-- Halo du nœud (sous les liaisons pour ne jamais masquer les fils) -->
    {#if valid}
      <circle class="node-pulse" cx="210" cy="200" r="9" />
    {/if}

    <!-- Liaison R1 → nœud → R2 : deux segments explicites, tracés au-dessus des boîtiers -->
    <line class="wire wire-link" x1="210" y1="164" x2="210" y2="200" />
    <line class="wire wire-link" x1="210" y1="200" x2="210" y2="236" />

    <text class="label-tag" x="181" y="104" text-anchor="end">R1</text>
    <text class="label-value" x="181" y="124" text-anchor="end">{r1Text}</text>
    <text class="label-small" x="181" y="142" text-anchor="end">ΔV {vr1Text}</text>
    <text class="label-current" x="238" y="127">I₁ = {currentTotalText}</text>

    <!-- Nœud de sortie -->
    <line class="wire" x1="210" y1="200" x2="381" y2="200" />
    <circle class="node" cx="210" cy="200" r="5" />
    <circle class="terminal" cx="392" cy="200" r="4.5" />
    <circle class="terminal" cx="392" cy="200" r="4.5" />
    <text class="label-tag accent" x="411" y="187">Vout</text>
    <text class="label-result" class:invalid={!valid} x="411" y="211">{voutText}</text>

    <!-- R2 -->
    <line class="wire" x1="210" y1="316" x2="210" y2={hasLoad ? '330' : '326'} />
    <text class="label-tag" x="181" y="258" text-anchor="end">R2</text>
    <text class="label-value" x="181" y="278" text-anchor="end">{r2Text}</text>
    <text class="label-small" x="181" y="296" text-anchor="end">ΔV {vr2Text}</text>
    <text class="label-current" x="238" y="281">I₂ = {currentR2Text}</text>

    {#if hasLoad}
      <!-- Branche de charge -->
      <circle class="node" cx="344" cy="200" r="3.5" />
      <line class="wire" x1="344" y1="200" x2="344" y2="236" />
      <rect class="resistor load" x="330" y="236" width="28" height="80" rx="4" />
      <line class="wire" x1="344" y1="316" x2="344" y2="330" />
      <text class="label-tag" x="374" y="252">Rload</text>
      <text class="label-value" x="374" y="271">{rloadText}</text>
      <text class="label-current" x="374" y="289">Iout = {currentLoadText}</text>

      <!-- Masse commune -->
      <line class="wire" x1="210" y1="330" x2="344" y2="330" />
      <line class="wire" x1="277" y1="330" x2="277" y2="338" />
      <line class="ground" x1="261" y1="338" x2="293" y2="338" />
      <line class="ground" x1="268" y1="345" x2="286" y2="345" />
      <line class="ground" x1="275" y1="352" x2="279" y2="352" />
    {:else}
      <!-- Masse -->
      <line class="wire" x1="210" y1="326" x2="210" y2="334" />
      <line class="ground" x1="194" y1="334" x2="226" y2="334" />
      <line class="ground" x1="201" y1="341" x2="219" y2="341" />
      <line class="ground" x1="208" y1="348" x2="212" y2="348" />
    {/if}

    {#if valid}
      <!-- Flux de courant animé : points lumineux circulant du VCC vers la masse -->
      <g class="flow-group" aria-hidden="true">
        <line class="flow" x1="210" y1="32" x2="210" y2="84" />
        <line class="flow" x1="210" y1="164" x2="210" y2="200" />
        <line class="flow" x1="210" y1="200" x2="210" y2="236" />
        <line class="flow" x1="210" y1="316" x2="210" y2="330" />
        {#if hasLoad}
          <polyline class="flow flow-load" points="210,200 344,200 344,236" />
          <line class="flow flow-load" x1="344" y1="316" x2="344" y2="330" />
        {/if}
      </g>
    {/if}
  </svg>
</div>

<style>
  .schematic-wrap {
    width: 100%;
    display: flex;
    justify-content: center;
  }

  .schematic-svg {
    width: 100%;
    max-width: 480px;
    height: auto;
    display: block;
    overflow: visible;
  }

  .wire {
    stroke: var(--wire);
    stroke-width: 2.4;
    stroke-linecap: round;
    fill: none;
  }

  /* Segments qui relient physiquement R1 et R2 au nœud de sortie. */
  .wire-link {
    stroke-width: 2.8;
  }

  .resistor {
    fill: var(--surface-2);
    stroke: var(--accent);
    stroke-width: 2.2;
  }

  .resistor.load {
    stroke: var(--accent-2);
  }

  .terminal {
    fill: var(--surface);
    stroke: var(--accent);
    stroke-width: 2.2;
  }

  .node {
    fill: var(--accent);
  }

  .node-pulse {
    fill: none;
    stroke: var(--accent);
    stroke-width: 2;
    transform-box: fill-box;
    transform-origin: center;
    animation: nodePulse 2.2s ease-in-out infinite;
  }

  .ground {
    stroke: var(--wire);
    stroke-width: 2.2;
    stroke-linecap: round;
  }

  .label-tag {
    fill: var(--muted);
    font-size: 11.5px;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }

  .label-tag.accent {
    fill: var(--accent);
  }

  .label-value {
    fill: var(--text);
    font-size: 14.5px;
    font-weight: 650;
    font-variant-numeric: tabular-nums;
  }

  .label-small {
    fill: var(--muted);
    font-size: 11px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }

  .label-current {
    fill: var(--accent);
    font-size: 11px;
    font-weight: 650;
    font-variant-numeric: tabular-nums;
  }

  .label-result {
    fill: var(--accent);
    font-size: 16px;
    font-weight: 750;
    font-variant-numeric: tabular-nums;
  }

  .label-result.invalid {
    fill: var(--muted);
  }

  .flow {
    fill: none;
    stroke: var(--accent);
    stroke-width: 4.8;
    stroke-linecap: round;
    stroke-dasharray: 0.1 19;
    opacity: 0.95;
    filter: drop-shadow(0 0 2.3px var(--accent));
    animation: flowMove 1.05s linear infinite;
  }

  .flow.flow-load {
    stroke: var(--accent-2);
    filter: drop-shadow(0 0 2.3px var(--accent-2));
    animation-duration: 1.3s;
  }

  @keyframes flowMove {
    to {
      stroke-dashoffset: -19.1;
    }
  }

  @keyframes nodePulse {
    0%,
    100% {
      opacity: 0.15;
      transform: scale(0.85);
    }
    50% {
      opacity: 0.55;
      transform: scale(1.35);
    }
  }

  @media (max-width: 640px) {
    .label-tag {
      font-size: 15.5px;
    }

    .label-value {
      font-size: 20.5px;
      font-weight: 700;
    }

    .label-small {
      font-size: 15px;
    }

    .label-current {
      font-size: 16px;
    }

    .label-result {
      font-size: 19.5px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .flow {
      animation: none;
      opacity: 0.6;
    }

    .node-pulse {
      animation: none;
      opacity: 0.3;
    }
  }
</style>
