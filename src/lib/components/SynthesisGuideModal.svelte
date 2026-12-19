<script lang="ts">
  import { onMount } from 'svelte';
  import { t } from '../i18n.svelte';

  interface GuideStep {
    title: string;
    paragraphs: string[];
    formula?: string;
    example?: string;
  }

  let { onclose }: { onclose: () => void } = $props();

  let step = $state(0);
  let closeButton = $state<HTMLButtonElement | null>(null);

  const steps = $derived.by((): GuideStep[] => [
    {
      title: t('Vout nominale'),
      paragraphs: [
        t('C’est la tension de sortie calculée avec VCC, R1 et R2 à leur valeur nominale, sans tenir compte des tolérances.'),
        t('La ligne « plage … » sous la valeur indique les bornes minimale et maximale que peut atteindre Vout dans le pire cas.'),
      ],
      formula: 'Vout = VCC × R2 / (R1 + R2)',
      example: t('3,30508 V nominale, avec une plage possible de 3,191 V à 3,415 V.'),
    },
    {
      title: t('Erreur nominale'),
      paragraphs: [
        t('C’est l’écart entre la tension obtenue et la tension cible.'),
        t('Elle est donnée en pourcentage et en volts. Un signe + signifie que Vout est au-dessus de la cible ; un signe − qu’elle est en dessous. Plus la valeur est proche de 0 %, plus la paire est précise.'),
      ],
      formula: '(Vout − Vcible) / Vcible × 100',
      example: t('+0,15 % (+5,08 mV) : la sortie dépasse la cible de 5,08 mV.'),
    },
    {
      title: t('Écart pire cas'),
      paragraphs: [
        t('C’est la dispersion maximale autour de Vout lorsque VCC, R1 et R2 varient en même temps dans leurs tolérances.'),
        t('C’est une borne garantie, pas une moyenne. « Cible dans la plage » signifie que la tension cible reste atteinte même dans le pire cas ; « cible hors plage » signale le contraire.'),
      ],
      formula: '± (Vout max − Vout min) / (2 × Vout) × 100',
      example: t('± 3,50 % : la sortie peut s’écarter de 3,50 % autour de sa valeur nominale.'),
    },
    {
      title: t('Séries E et impédance'),
      paragraphs: [
        t('Les séries CEI 60063 (E6, E12, E24, E48, E96) contiennent les valeurs normalisées disponibles dans le commerce.'),
        t('Plus la série est fine, plus les valeurs sont rapprochées : E24 correspond à environ 5 % de tolérance typique, E96 à environ 1 %.'),
        t('R totale = R1 + R2 contrôle le courant consommé et l’impédance vue par la source. Une valeur faible consomme plus de courant ; une valeur élevée rend la sortie plus sensible à la charge.'),
      ],
      example: t('E24 : 193 valeurs de 0,1 Ω à 10 MΩ.'),
    },
    {
      title: t('Courant et puissance'),
      paragraphs: [
        t('Le courant total traverse R1 puis se répartit entre R2 et la charge éventuelle.'),
        t('La puissance totale est celle fournie par la source. Vérifiez-la pour dimensionner l’alimentation et choisir des résistances adaptées.'),
      ],
      formula: 'I = VCC / (R1 + R2)   ·   P = VCC × I',
      example: t('5 V et 20 kΩ : I = 250 µA et P = 1,25 mW.'),
    },
    {
      title: t('Classement'),
      paragraphs: [
        t('Le menu « Trier par » change uniquement l’ordre d’affichage des paires.'),
        t('« Écart pire cas » place en tête les montages les plus robustes face aux tolérances. « Précision nominale » privilégie l’erreur la plus faible sans tenir compte des tolérances. Les valeurs calculées restent identiques.'),
      ],
      example: t('Pour une conception fiable, commencez par « Écart pire cas ».'),
    },
  ]);

  const current = $derived(steps[Math.min(step, steps.length - 1)]);

  onMount(() => {
    const previous = document.activeElement as HTMLElement | null;
    closeButton?.focus();
    return () => previous?.focus?.();
  });

  function previousStep(): void {
    if (step > 0) step -= 1;
  }

  function nextStep(): void {
    if (step < steps.length - 1) step += 1;
    else onclose();
  }

  function handleKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      onclose();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      nextStep();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      previousStep();
    }
  }
</script>

<svelte:window onkeydown={handleKeydown} />

<div class="modal-layer">
  <button
    type="button"
    class="modal-backdrop-btn"
    aria-label={t('Fermer le guide')}
    onclick={onclose}
  ></button>

  <dialog open class="modal-card guide-modal" aria-modal="true" aria-labelledby="guide-title">
    <header class="guide-head">
      <div class="guide-heading">
        <h2 id="guide-title">{t('Comprendre les combinaisons')}</h2>
        <p>{t('Chaque indicateur expliqué simplement.')}</p>
      </div>
      <div class="guide-head-actions">
        <span class="guide-count" aria-hidden="true">{step + 1} / {steps.length}</span>
        <button
          type="button"
          class="icon-btn"
          bind:this={closeButton}
          onclick={onclose}
          aria-label={t('Fermer')}
        >
          ✕
        </button>
      </div>
    </header>

    <div class="guide-body">
      {#key step}
        <section class="guide-step" aria-live="polite">
          <div class="guide-step-head">
            <span class="guide-number" aria-hidden="true">{step + 1}</span>
            <h3>{current.title}</h3>
          </div>
          {#each current.paragraphs as paragraph}
            <p>{paragraph}</p>
          {/each}
          {#if current.formula}
            <div class="guide-formula">{current.formula}</div>
          {/if}
          {#if current.example}
            <div class="guide-example">
              <span>{t('Exemple')}</span>
              <p>{current.example}</p>
            </div>
          {/if}
        </section>
      {/key}
    </div>

    <footer class="guide-foot">
      <button
        type="button"
        class="btn btn-ghost guide-nav"
        onclick={previousStep}
        disabled={step === 0}
      >
        <span aria-hidden="true">←</span>
        {t('Précédent')}
      </button>

      <div class="guide-dots" aria-label={t('Étapes du guide')}>
        {#each steps as item, index}
          <button
            type="button"
            class:active={index === step}
            aria-current={index === step ? 'step' : undefined}
            aria-label={t('Étape {n} : {title}', { n: index + 1, title: item.title })}
            onclick={() => (step = index)}
          ></button>
        {/each}
      </div>

      <button type="button" class="btn btn-primary guide-nav" onclick={nextStep}>
        {step === steps.length - 1 ? t('Fermer') : t('Suivant')}
        {#if step < steps.length - 1}<span aria-hidden="true">→</span>{/if}
      </button>
    </footer>
  </dialog>
</div>

<style>
  .guide-modal {
    display: flex;
    flex-direction: column;
    width: min(780px, 100%);
    max-height: min(86vh, 880px);
    padding: 0;
    overflow: hidden;
  }

  .guide-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 18px;
    padding: 22px 26px 12px;
    border-bottom: 1px solid var(--border);
  }

  .guide-heading h2 {
    margin: 0;
    font-size: 23px;
    line-height: 1.2;
    letter-spacing: -0.03em;
  }

  .guide-heading p {
    margin: 5px 0 0;
    color: var(--muted);
    font-size: 14px;
    line-height: 1.4;
  }

  .guide-head-actions {
    display: flex;
    align-items: center;
    gap: 10px;
    flex: 0 0 auto;
  }

  .guide-count {
    color: var(--muted);
    font-size: 13px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .guide-body {
    min-height: 0;
    overflow-y: auto;
    padding: 8px 26px 26px;
  }

  .guide-step {
    padding-top: 14px;
    animation: guideStepIn 0.18s ease-out;
  }

  .guide-step-head {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 14px;
  }

  .guide-number {
    display: inline-grid;
    place-items: center;
    width: 34px;
    height: 34px;
    flex: 0 0 auto;
    border-radius: 11px;
    background: var(--accent-soft);
    color: var(--accent);
    font-size: 15px;
    font-weight: 800;
  }

  .guide-step h3 {
    margin: 0;
    font-size: 22px;
    line-height: 1.25;
    letter-spacing: -0.025em;
  }

  .guide-step p {
    margin: 0 0 11px;
    color: var(--text-soft);
    font-size: 16.5px;
    line-height: 1.65;
  }

  .guide-step p:last-of-type {
    margin-bottom: 0;
  }

  .guide-formula {
    margin-top: 18px;
    padding: 14px 16px;
    border: 1px solid var(--border);
    border-radius: 12px;
    background: var(--surface-2);
    color: var(--text);
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size: 15px;
    font-weight: 600;
    line-height: 1.55;
    overflow-x: auto;
  }

  .guide-example {
    margin-top: 16px;
    padding: 13px 15px;
    border-left: 3px solid var(--accent);
    border-radius: 0 12px 12px 0;
    background: var(--accent-soft);
  }

  .guide-example span {
    display: block;
    margin-bottom: 3px;
    color: var(--accent);
    font-size: 10.5px;
    font-weight: 800;
    letter-spacing: 0.09em;
    text-transform: uppercase;
  }

  .guide-example p {
    margin: 0;
    color: var(--text-soft);
    font-size: 15px;
    line-height: 1.5;
  }

  .guide-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
    padding: 14px 26px;
    border-top: 1px solid var(--border);
    background: var(--surface);
  }

  .guide-nav {
    min-height: 42px;
    display: inline-flex;
    align-items: center;
    gap: 7px;
    white-space: nowrap;
  }

  .guide-dots {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    flex: 1;
  }

  .guide-dots button {
    width: 9px;
    height: 9px;
    padding: 0;
    border: 1px solid var(--border-strong);
    border-radius: 999px;
    background: var(--surface-2);
    cursor: pointer;
    transition: width 0.16s ease, background 0.16s ease, border-color 0.16s ease;
  }

  .guide-dots button:hover {
    border-color: var(--accent);
  }

  .guide-dots button.active {
    width: 23px;
    border-color: var(--accent);
    background: var(--accent);
  }

  @keyframes guideStepIn {
    from {
      opacity: 0;
      transform: translateX(8px);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .guide-step {
      animation: none;
    }
  }

  @media (max-width: 640px) {
    .guide-head {
      padding: 18px 18px 10px;
    }

    .guide-heading h2 {
      font-size: 20px;
    }

    .guide-heading p {
      font-size: 12.5px;
    }

    .guide-body {
      padding: 4px 18px 20px;
    }

    .guide-step h3 {
      font-size: 20px;
    }

    .guide-step p {
      font-size: 16px;
    }

    .guide-formula {
      font-size: 13.5px;
    }

    .guide-foot {
      flex-wrap: wrap;
      justify-content: center;
      padding: 12px 18px;
      gap: 10px;
    }

    .guide-nav {
      flex: 1;
      justify-content: center;
    }

    .guide-dots {
      order: 3;
      flex-basis: 100%;
    }
  }
</style>
