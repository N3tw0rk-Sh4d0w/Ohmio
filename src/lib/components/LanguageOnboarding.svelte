<script lang="ts">
  import { onMount } from 'svelte';
  import { fly } from 'svelte/transition';
  import {
    i18nState,
    LOCALES,
    LOCALE_META,
    setLocale,
    t,
    type Locale,
  } from '../i18n.svelte';
  import Logo from './Logo.svelte';
  import ThemeToggle from './ThemeToggle.svelte';

  interface Props {
    oncontinue: () => void;
    resolvedTheme: 'light' | 'dark';
    ontoggletheme: () => void;
  }

  let { oncontinue, resolvedTheme, ontoggletheme }: Props = $props();

  let loading = $state<Locale | null>(null);
  let failed = $state(false);
  let card: HTMLElement | undefined = $state();

  onMount(() => {
    card?.focus({ preventScroll: true });
  });

  async function choose(locale: Locale): Promise<void> {
    if (loading !== null) return;
    failed = false;
    if (locale === i18nState.locale) return;
    loading = locale;
    const ok = await setLocale(locale);
    loading = null;
    if (!ok) failed = true;
  }

  function next(): void {
    if (loading !== null) return;
    oncontinue();
  }
</script>

<div class="app onboarding">
  <header class="onboarding-topbar">
    <div class="brand">
      <div class="brand-icon">
        <Logo />
      </div>
      <div class="brand-text">
        <h1>Ohmio</h1>
        <p>{t('Pont diviseur · exact & hors-ligne')}</p>
      </div>
    </div>
    <ThemeToggle {resolvedTheme} ontoggle={ontoggletheme} />
  </header>

  <main class="onboarding-main">
    <section
      bind:this={card}
      class="onboarding-card"
      aria-labelledby="onboarding-title"
      tabindex="-1"
      transition:fly={{ y: 12, duration: 200 }}
    >
      <div class="onboarding-head">
        <span class="onboarding-step" aria-hidden="true">01</span>
        <div>
          <p class="eyebrow">Ohmio</p>
          <h2 id="onboarding-title">{t('Choisir la langue')}</h2>
          <p class="onboarding-note">{t('Votre choix est mémorisé sur cet appareil.')}</p>
        </div>
      </div>

      <div class="onboarding-grid" role="group" aria-label={t('Choisir la langue')}>
        {#each LOCALES as locale (locale)}
          {@const meta = LOCALE_META[locale]}
          <button
            type="button"
            class="onboarding-lang"
            class:active={locale === i18nState.locale}
            aria-pressed={locale === i18nState.locale}
            disabled={loading !== null}
            aria-busy={loading === locale}
            onclick={() => choose(locale)}
          >
            <span class="onboarding-lang-name" lang={meta.htmlLang}>{meta.native}</span>
            <span class="onboarding-lang-side" aria-hidden="true">
              {#if loading === locale}
                <span class="onboarding-spinner"></span>
              {:else if locale === i18nState.locale}
                <svg viewBox="0 0 20 20" width="16" height="16">
                  <path
                    d="M4.5 10.5 8.2 14l7.3-8"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2.2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              {:else}
                <span class="onboarding-lang-code">{meta.short}</span>
              {/if}
            </span>
          </button>
        {/each}
      </div>

      {#if failed}
        <p class="lang-menu-error onboarding-error" role="alert">
          {t('Impossible de charger cette langue.')}
        </p>
      {/if}

      <div class="onboarding-foot">
        <button
          type="button"
          class="btn btn-primary onboarding-next"
          onclick={next}
          disabled={loading !== null}
        >
          {t('Suivant')}
          <svg viewBox="0 0 20 20" width="17" height="17" aria-hidden="true">
            <path
              d="M4 10h11M11 5.5 15.5 10 11 14.5"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </button>
      </div>
    </section>
  </main>
</div>

<style>
  .onboarding {
    min-height: 100dvh;
  }

  .onboarding-topbar {
    width: 100%;
    max-width: 1160px;
    margin: 0 auto;
    padding: 22px 28px 10px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  }

  .onboarding-main {
    flex: 1;
    display: grid;
    place-items: center;
    width: 100%;
    padding: 18px 28px 42px;
  }

  .onboarding-card {
    width: min(980px, 100%);
    padding: 26px 28px 24px;
    border: 1px solid var(--border);
    border-radius: 26px;
    background: var(--hero-grad), var(--surface);
    box-shadow: var(--shadow);
  }

  .onboarding-card:focus {
    outline: none;
  }

  .onboarding-head {
    display: flex;
    align-items: center;
    gap: 14px;
  }

  .onboarding-head .eyebrow {
    margin: 0 0 2px;
  }

  .onboarding-step {
    flex: 0 0 auto;
    width: 42px;
    height: 42px;
    display: grid;
    place-items: center;
    border-radius: 13px;
    background: var(--accent-soft);
    color: var(--accent);
    font-size: 12px;
    font-weight: 800;
    letter-spacing: 0.04em;
    font-variant-numeric: tabular-nums;
  }

  .onboarding-head h2 {
    margin: 0;
    font-size: clamp(22px, 2.6vw, 30px);
    line-height: 1.12;
    letter-spacing: -0.035em;
  }

  .onboarding-note {
    margin: 4px 0 0;
    color: var(--muted);
    font-size: 12.5px;
    line-height: 1.45;
  }

  .onboarding-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(165px, 1fr));
    gap: 8px;
    margin-top: 20px;
  }

  .onboarding-lang {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    min-height: 48px;
    padding: 8px 12px 8px 14px;
    border: 1px solid var(--border);
    border-radius: 13px;
    background: var(--surface-2);
    color: var(--text-soft);
    font-size: 13px;
    font-weight: 650;
    text-align: left;
    cursor: pointer;
    transition:
      border-color 0.14s ease,
      background 0.14s ease,
      color 0.14s ease,
      transform 0.14s ease;
  }

  .onboarding-lang:hover:not(:disabled) {
    border-color: var(--accent);
    color: var(--accent);
    transform: translateY(-1px);
  }

  .onboarding-lang:focus-visible {
    outline: none;
    box-shadow: inset 0 0 0 2px var(--accent);
  }

  .onboarding-lang.active {
    border-color: var(--accent);
    background: var(--accent-soft);
    color: var(--accent);
  }

  .onboarding-lang:disabled {
    cursor: progress;
    opacity: 0.72;
  }

  .onboarding-lang-name {
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .onboarding-lang-side {
    flex: 0 0 auto;
    width: 24px;
    display: grid;
    place-items: center;
    color: var(--muted);
  }

  .onboarding-lang.active .onboarding-lang-side {
    color: var(--accent);
  }

  .onboarding-lang-code {
    font-size: 9.5px;
    font-weight: 800;
    letter-spacing: 0.05em;
    opacity: 0.75;
  }

  .onboarding-spinner {
    width: 15px;
    height: 15px;
    border-radius: 50%;
    border: 2px solid var(--border-strong);
    border-top-color: var(--accent);
    animation: onboardingSpin 0.7s linear infinite;
  }

  @keyframes onboardingSpin {
    to {
      transform: rotate(360deg);
    }
  }

  .onboarding-error {
    margin: 12px 0 0;
  }

  .onboarding-foot {
    display: flex;
    justify-content: flex-end;
    margin-top: 20px;
    padding-top: 16px;
    border-top: 1px solid var(--border);
  }

  .onboarding-next {
    min-height: 48px;
    min-width: 190px;
    padding: 0 22px;
    border-radius: 13px;
    font-size: 14px;
    gap: 8px;
  }

  @media (max-width: 640px) {
    .onboarding-topbar {
      padding: 16px 14px 4px;
    }

    .onboarding-main {
      padding: 10px 14px 28px;
      place-items: start center;
    }

    .onboarding-card {
      padding: 18px 16px 16px;
      border-radius: 21px;
    }

    .onboarding-head {
      align-items: flex-start;
      gap: 11px;
    }

    .onboarding-step {
      width: 36px;
      height: 36px;
      border-radius: 11px;
      font-size: 11px;
    }

    .onboarding-grid {
      grid-template-columns: repeat(auto-fill, minmax(136px, 1fr));
      gap: 7px;
      margin-top: 16px;
    }

    .onboarding-lang {
      min-height: 46px;
      padding: 6px 9px 6px 11px;
      font-size: 12.5px;
    }

    .onboarding-foot {
      margin-top: 16px;
      padding-top: 14px;
    }

    .onboarding-next {
      width: 100%;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .onboarding-spinner {
      animation: none;
    }

    .onboarding-lang {
      transition: none;
    }
  }
</style>
