<script lang="ts">
  import { onMount } from 'svelte';
  import { fly } from 'svelte/transition';
  import { calculateDivider } from '../divider';
  import { displayNumber, displaySI } from '../format';
  import {
    i18nState,
    LOCALES,
    LOCALE_META,
    localizeDecimal,
    setLocale,
    t,
    type Locale,
  } from '../i18n.svelte';
  import { makeRational, toNumber, ZERO } from '../rational';
  import { getSeriesValues } from '../series';
  import LanguageMenu from './LanguageMenu.svelte';
  import Logo from './Logo.svelte';
  import ThemeToggle from './ThemeToggle.svelte';

  interface DemoValues {
    vcc: string;
    r1: string;
    r2: string;
    tol: string;
  }

  interface Props {
    onopen: () => void;
    onopenwith: (values: DemoValues) => void;
    showLanguagePicker: boolean;
    onlocaleconfirmed: () => void;
    resolvedTheme: 'light' | 'dark';
    ontoggletheme: () => void;
  }

  let {
    onopen,
    onopenwith,
    showLanguagePicker,
    onlocaleconfirmed,
    resolvedTheme,
    ontoggletheme,
  }: Props = $props();

  interface InstallPromptEvent extends Event {
    prompt(): Promise<void>;
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
  }

  let installPrompt = $state<InstallPromptEvent | null>(null);

  onMount(() => {
    const onBeforeInstall = (event: Event): void => {
      event.preventDefault();
      installPrompt = event as InstallPromptEvent;
    };
    const onInstalled = (): void => {
      installPrompt = null;
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  });

  async function installApp(): Promise<void> {
    const prompt = installPrompt;
    if (!prompt) return;
    await prompt.prompt();
    try {
      await prompt.userChoice;
    } catch {
      // invitation fermée : l'application reste installable depuis le navigateur
    }
    installPrompt = null;
  }

  let loading = $state<Locale | null>(null);
  let failed = $state(false);

  async function choose(locale: Locale, fromPicker = false): Promise<void> {
    if (loading !== null) return;
    if (locale === i18nState.locale) {
      if (fromPicker) onlocaleconfirmed();
      return;
    }
    loading = locale;
    failed = false;
    const ok = await setLocale(locale);
    loading = null;
    if (ok) {
      if (fromPicker) onlocaleconfirmed();
    } else {
      failed = true;
    }
  }

  function openApp(event: MouseEvent): void {
    event.preventDefault();
    onopen();
  }

  const R_VALUES = getSeriesValues('E24').filter((value) => value.ohms >= 1000 && value.ohms <= 100000);

  function indexOfR(ohms: number): number {
    return Math.max(
      0,
      R_VALUES.findIndex((value) => value.ohms === ohms),
    );
  }

  function toKiloInput(ohms: number): string {
    return `${localizeDecimal(String(ohms / 1000))}k`;
  }

  const PRESETS = [
    { vcc: 50, vccText: '5', targetText: '3.3', r1: 2000, r2: 3900 },
    { vcc: 120, vccText: '12', targetText: '3.3', r1: 18000, r2: 6800 },
    { vcc: 90, vccText: '9', targetText: '3.3', r1: 7500, r2: 4300 },
    { vcc: 50, vccText: '5', targetText: '2.5', r1: 10000, r2: 10000 },
  ];
  const VCC_OPTIONS = [33, 50, 90, 120, 240] as const;

  let vccTenths = $state(50);
  let r1Index = $state(indexOfR(2000));
  let r2Index = $state(indexOfR(3900));
  let tolPct = $state(5);

  const r1Value = $derived(R_VALUES[r1Index]);
  const r2Value = $derived(R_VALUES[r2Index]);
  const r1Rational = $derived(makeRational(r1Value.milli, 1000n));
  const r2Rational = $derived(makeRational(r2Value.milli, 1000n));
  const vccRational = $derived(makeRational(BigInt(vccTenths), 10n));
  const toleranceRational = $derived(makeRational(BigInt(tolPct), 1n));

  const result = $derived.by(() =>
    calculateDivider({
      vcc: vccRational,
      r1: r1Rational,
      r2: r2Rational,
      rload: null,
      tolR1Pct: toleranceRational,
      tolR2Pct: toleranceRational,
      tolVccPct: ZERO,
    }),
  );

  const vccLabel = $derived(displaySI(vccRational, 'V', 3));
  const r1Label = $derived(displaySI(r1Rational, 'Ω', 3));
  const r2Label = $derived(displaySI(r2Rational, 'Ω', 3));
  const voutLabel = $derived(displaySI(result.vout, 'V', 6));
  const voutMinLabel = $derived(displaySI(result.voutMin, 'V', 4));
  const voutMaxLabel = $derived(displaySI(result.voutMax, 'V', 4));
  const exactFraction = $derived(`${result.vout.n}/${result.vout.d} V`);
  const toleranceHalfLabel = $derived(displayNumber(toNumber(result.toleranceHalfPct), 2));

  const voutPct = $derived(
    Math.max(0, Math.min(100, (toNumber(result.vout) / toNumber(vccRational)) * 100)),
  );
  const rangeStartPct = $derived(
    Math.max(0, Math.min(100, (toNumber(result.voutMin) / toNumber(vccRational)) * 100)),
  );
  const rangeEndPct = $derived(
    Math.max(0, Math.min(100, (toNumber(result.voutMax) / toNumber(vccRational)) * 100)),
  );
  const rangeWidthPct = $derived(Math.max(0.8, rangeEndPct - rangeStartPct));

  const activePreset = $derived(
    PRESETS.findIndex(
      (preset) =>
        preset.vcc === vccTenths && preset.r1 === r1Value.ohms && preset.r2 === r2Value.ohms,
    ),
  );

  function applyPreset(preset: (typeof PRESETS)[number]): void {
    vccTenths = preset.vcc;
    r1Index = indexOfR(preset.r1);
    r2Index = indexOfR(preset.r2);
  }

  function openWithDemo(event: MouseEvent): void {
    event.preventDefault();
    onopenwith({
      vcc: localizeDecimal(String(vccTenths / 10)),
      r1: toKiloInput(r1Value.ohms),
      r2: toKiloInput(r2Value.ohms),
      tol: String(tolPct),
    });
  }

  const FEATURES = [
    {
      icon: 'M5 12.5 9 16.5 19 6.5',
      tag: 'BigInt',
      title: 'Calcul exact en fractions',
      text: 'Arithmétique rationnelle BigInt : aucun arrondi binaire avant l’affichage.',
    },
    {
      icon: 'M4 17 17 4l3 3L7 20l-3-3zM8 13l2 2M11 10l2 2M14 7l2 2',
      tag: 'RSS · MC',
      title: 'Tolérances pire cas',
      text: 'Bornes Vout min et max exactes avec tolérances R1, R2 et VCC séparées, estimation RSS et Monte-Carlo.',
    },
    {
      icon: 'M10.5 17a6.5 6.5 0 1 1 0-13 6.5 6.5 0 0 1 0 13zM15.5 15.5 21 21',
      tag: 'E6 → E96',
      title: 'Synthèse E-series',
      text: 'Trouvez les couples R1/R2 des séries CEI 60063 (E6 à E96) les plus proches d’une cible.',
    },
    {
      icon: 'M13 2 4 14h7l-1 8 9-12h-7l1-8z',
      tag: 'Thévenin',
      title: 'Charge, courants et puissances',
      text: 'Résistance de charge, Thévenin, chute en charge, courants et alertes de dissipation.',
    },
    {
      icon: 'M18 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM6 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM18 21a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4',
      tag: 'CSV · #s=',
      title: 'Code couleur et partage',
      text: 'Code couleur 4/5 anneaux, historique local, lien de partage et export CSV localisé.',
    },
    {
      icon: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
      tag: 'PWA',
      title: 'Hors-ligne et multilingue',
      text: 'PWA installable sur PC et mobile, disponible en 14 langues, sans serveur.',
    },
  ];
</script>

<div class="app landing">
  <header class="landing-topbar">
    <div class="brand">
      <div class="brand-icon">
        <Logo />
      </div>
      <div class="brand-text">
        <h1>Ohmio</h1>
        <p>{t('Pont diviseur · exact & hors-ligne')}</p>
      </div>
    </div>
    <div class="topbar-actions">
      <LanguageMenu />
      <ThemeToggle {resolvedTheme} ontoggle={ontoggletheme} />
    </div>
  </header>

  <main class="landing-main">
    {#if showLanguagePicker}
      <section
        class="card landing-onboarding"
        aria-labelledby="landing-lang-title"
        transition:fly={{ y: -10, duration: 180 }}
      >
        <div class="landing-onboarding-head">
          <span class="landing-step" aria-hidden="true">01</span>
          <div>
            <h2 id="landing-lang-title">{t('Choisir la langue')}</h2>
            <p class="landing-lang-note">{t('Votre choix est mémorisé sur cet appareil.')}</p>
          </div>
        </div>
        <div class="landing-lang-grid" role="group" aria-label={t('Choisir la langue')}>
          {#each LOCALES as locale (locale)}
            {@const meta = LOCALE_META[locale]}
            <button
              type="button"
              class="landing-lang-option"
              class:active={locale === i18nState.locale}
              aria-pressed={locale === i18nState.locale}
              disabled={loading !== null}
              aria-busy={loading === locale}
              onclick={() => choose(locale, true)}
            >
              <span class="landing-lang-name" lang={meta.htmlLang}>{meta.native}</span>
              <span class="landing-lang-side" aria-hidden="true">
                {#if loading === locale}
                  <span class="landing-spinner"></span>
                {:else if locale === i18nState.locale}
                  <svg viewBox="0 0 20 20" width="15" height="15">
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
                  <span class="landing-lang-code">{meta.short}</span>
                {/if}
              </span>
            </button>
          {/each}
        </div>
        {#if failed}
          <p class="lang-menu-error" role="alert">{t('Impossible de charger cette langue.')}</p>
        {/if}
      </section>
    {/if}

    <section class="landing-hero">
      <div class="landing-hero-copy">
        <p class="eyebrow">{t('Pont diviseur · exact & hors-ligne')}</p>
        <h2>{t('Le pont diviseur de tension, en toute précision.')}</h2>
        <p class="landing-lead">
          {t(
            'Calculez Vout en fractions exactes, explorez les tolérances pire cas et trouvez les couples R1/R2 normalisés CEI 60063 — hors-ligne, sur PC et mobile.',
          )}
        </p>
        <div class="landing-cta">
          <a class="btn btn-primary landing-cta-main" href="/app" onclick={openApp}>
            {t('Ouvrir le calculateur')}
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
          </a>
          {#if installPrompt}
            <button
              type="button"
              class="btn btn-ghost landing-install-btn"
              onclick={installApp}
            >
              <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
                <path
                  d="M10 3v9m0 0 3.5-3.5M10 12 6.5 8.5M4 14.5v1A1.5 1.5 0 0 0 5.5 17h9a1.5 1.5 0 0 0 1.5-1.5v-1"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
              {t('Installer l’application')}
            </button>
          {/if}
          <span class="landing-cta-note">
            {t('Installable · fonctionne hors-ligne · aucune donnée envoyée')}
          </span>
        </div>
        <p class="landing-trust">
          <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
            <path
              d="M10 2.2 4 4.8v4.6c0 3.6 2.4 6.5 6 8.4 3.6-1.9 6-4.8 6-8.4V4.8L10 2.2Z"
              fill="none"
              stroke="currentColor"
              stroke-width="1.7"
              stroke-linejoin="round"
            />
            <path
              d="m7.2 10 1.9 1.9 3.7-4"
              fill="none"
              stroke="currentColor"
              stroke-width="1.7"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          {t('Aucune donnée ne quitte votre appareil.')}
        </p>
      </div>

      <div class="demo-shell">
        <div class="demo-head">
          <div class="demo-title-wrap">
            <span class="demo-live-dot" aria-hidden="true"></span>
            <h3 id="demo-title">{t('Démo interactive')}</h3>
          </div>
          <span class="demo-badge">E24 · ± {tolPct} %</span>
        </div>

        <div class="demo-presets" role="group" aria-label={t('Démo interactive')}>
          {#each PRESETS as preset, index (`${preset.vcc}-${preset.r1}-${preset.r2}`)}
            <button
              type="button"
              class="demo-preset"
              class:active={activePreset === index}
              aria-pressed={activePreset === index}
              onclick={() => applyPreset(preset)}
            >
              {localizeDecimal(preset.vccText)} V → {localizeDecimal(preset.targetText)} V
            </button>
          {/each}
        </div>

        <div class="demo-stage">
          <div class="demo-schematic">
            <svg
              class="demo-diagram"
              viewBox="0 0 250 242"
              role="img"
              aria-label={`${t('Démo interactive')} — ${voutLabel}`}
            >
              <line class="wire" x1="78" y1="22" x2="78" y2="46" />
              <circle class="term" cx="78" cy="19" r="3.5" />
              <text class="tag" x="62" y="25" text-anchor="end">VCC</text>
              <text class="val" x="62" y="41" text-anchor="end">{vccLabel}</text>

              <rect class="res" x="65" y="46" width="26" height="52" rx="5" />
              <line class="wire" x1="78" y1="98" x2="78" y2="122" />
              <text class="tag" x="55" y="66" text-anchor="end">R1</text>
              <text class="val" x="55" y="82" text-anchor="end">{r1Label}</text>

              <circle class="node" cx="78" cy="122" r="5" />
              <line class="wire" x1="78" y1="122" x2="168" y2="122" />
              <circle class="term accent" cx="174" cy="122" r="3.5" />
              <text class="tag accent" x="184" y="117">Vout</text>
              <text class="val accent" x="184" y="134">{voutLabel}</text>

              <rect class="res" x="65" y="154" width="26" height="52" rx="5" />
              <line class="wire" x1="78" y1="122" x2="78" y2="154" />
              <line class="wire" x1="78" y1="206" x2="78" y2="222" />
              <text class="tag" x="55" y="174" text-anchor="end">R2</text>
              <text class="val" x="55" y="190" text-anchor="end">{r2Label}</text>

              <line class="ground" x1="63" y1="222" x2="93" y2="222" />
              <line class="ground" x1="69" y1="229" x2="87" y2="229" />
              <line class="ground" x1="74" y1="236" x2="82" y2="236" />
            </svg>
          </div>

          <div class="demo-readout">
            <div class="demo-readout-head">
              <span class="demo-vout-label">{t('Vout nominale')}</span>
              <span class="demo-tol-badge">
                {t('± {value} % pire cas', { value: toleranceHalfLabel })}
              </span>
            </div>
            <strong class="demo-vout">{voutLabel}</strong>
            <span class="demo-fraction">= {exactFraction}</span>
            <div class="demo-meter" aria-hidden="true">
              <div class="demo-meter-track">
                <div class="demo-meter-fill" style={`width: ${voutPct.toFixed(1)}%`}></div>
                <div
                  class="demo-meter-range"
                  style={`left: ${rangeStartPct.toFixed(1)}%; width: ${rangeWidthPct.toFixed(1)}%`}
                ></div>
              </div>
              <div class="demo-meter-scale"><span>0 V</span><span>{vccLabel}</span></div>
            </div>
            <p class="demo-range">
              {t('plage {min} – {max}', { min: voutMinLabel, max: voutMaxLabel })}
            </p>
          </div>
        </div>

        <div class="demo-controls">
          <div class="demo-vcc-row">
            <span class="demo-control-label">VCC</span>
            <div class="demo-vcc-options" role="group" aria-label="VCC">
              {#each VCC_OPTIONS as option (option)}
                <button
                  type="button"
                  class="demo-vcc-btn"
                  class:active={vccTenths === option}
                  aria-pressed={vccTenths === option}
                  onclick={() => (vccTenths = option)}
                >
                  {localizeDecimal(String(option / 10))} V
                </button>
              {/each}
            </div>
          </div>

          <label class="demo-slider-row">
            <span class="demo-control-label">R1</span>
            <input
              type="range"
              min="0"
              max={R_VALUES.length - 1}
              step="1"
              bind:value={r1Index}
              aria-label="R1"
            />
            <output>{r1Label}</output>
          </label>

          <label class="demo-slider-row">
            <span class="demo-control-label">R2</span>
            <input
              type="range"
              min="0"
              max={R_VALUES.length - 1}
              step="1"
              bind:value={r2Index}
              aria-label="R2"
            />
            <output>{r2Label}</output>
          </label>

          <label class="demo-slider-row">
            <span class="demo-control-label">± %</span>
            <input
              type="range"
              min="0"
              max="10"
              step="1"
              bind:value={tolPct}
              aria-label={t('Tolérances')}
            />
            <output>± {tolPct} %</output>
          </label>
        </div>

        <div class="demo-foot">
          <p class="demo-hint">
            {t('Déplacez R1, R2 et les tolérances : tout se recalcule instantanément.')}
          </p>
          <a class="btn btn-primary demo-cta" href="/app" onclick={openWithDemo}>
            {t('Ouvrir avec ces valeurs')}
            <svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true">
              <path
                d="M4 10h11M11 5.5 15.5 10 11 14.5"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </a>
        </div>
      </div>
    </section>

    <section class="landing-features" aria-labelledby="landing-features-title">
      <div class="landing-section-head landing-features-head">
        <div>
          <p class="eyebrow">Ohmio</p>
          <h2 id="landing-features-title">{t('Ce que fait Ohmio')}</h2>
          <p class="landing-section-sub">
            {t(
              'Un calculateur de terrain pour l’électronique, du choix des composants à la vérification des marges.',
            )}
          </p>
        </div>
      </div>

      <div class="landing-feature-grid">
        {#each FEATURES as feature (feature.title)}
          <article class="card landing-feature">
            <div class="landing-feature-top">
              <span class="landing-feature-icon">
                <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                  <path
                    d={feature.icon}
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.9"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </span>
              <span class="landing-feature-tag">{feature.tag}</span>
            </div>
            <h3>{t(feature.title)}</h3>
            <p>{t(feature.text)}</p>
          </article>
        {/each}
      </div>
    </section>

    <section class="card landing-cta-band">
      <div>
        <h2>{t('Prêt à calculer ?')}</h2>
        <p>{t('Installable · fonctionne hors-ligne · aucune donnée envoyée')}</p>
      </div>
      <a class="btn btn-primary landing-cta-main" href="/app" onclick={openApp}>
        {t('Ouvrir le calculateur')}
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
      </a>
    </section>
  </main>

  <footer class="footer">
    <p>
      <span class="footer-dot"></span>
      {t('Calcul exact par fractions · fonctionne hors-ligne · installable sur PC et mobile')}
    </p>
  </footer>
</div>

<style>
  .landing-topbar {
    width: 100%;
    max-width: 1240px;
    margin: 0 auto;
    padding: 22px 28px 10px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  }

  .landing-main {
    width: 100%;
    max-width: 1200px;
    margin: 0 auto;
    padding: 18px 28px 46px;
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 30px;
  }

  /* ---------- Onboarding de langue (premier lancement) ---------- */

  .landing-onboarding {
    padding: 20px 22px 22px;
    background: var(--hero-grad), var(--surface);
  }

  .landing-onboarding-head {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .landing-step {
    flex: 0 0 auto;
    width: 34px;
    height: 34px;
    display: grid;
    place-items: center;
    border-radius: 11px;
    background: var(--accent-soft);
    color: var(--accent);
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 0.04em;
    font-variant-numeric: tabular-nums;
  }

  .landing-onboarding h2 {
    margin: 0;
    font-size: 20px;
    line-height: 1.15;
    letter-spacing: -0.025em;
  }

  .landing-lang-note {
    margin: 2px 0 0;
    color: var(--muted);
    font-size: 11.5px;
    line-height: 1.4;
  }

  .landing-lang-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(142px, 1fr));
    gap: 7px;
    margin-top: 15px;
  }

  .landing-lang-option {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 9px;
    min-height: 40px;
    padding: 6px 10px 6px 12px;
    border: 1px solid var(--border);
    border-radius: 11px;
    background: var(--surface-2);
    color: var(--text-soft);
    font-size: 12.5px;
    font-weight: 650;
    text-align: left;
    cursor: pointer;
    transition:
      border-color 0.14s ease,
      background 0.14s ease,
      color 0.14s ease,
      transform 0.14s ease;
  }

  .landing-lang-option:hover:not(:disabled) {
    border-color: var(--accent);
    color: var(--accent);
    transform: translateY(-1px);
  }

  .landing-lang-option:focus-visible {
    outline: none;
    box-shadow: inset 0 0 0 2px var(--accent);
  }

  .landing-lang-option.active {
    border-color: var(--accent);
    background: var(--accent-soft);
    color: var(--accent);
  }

  .landing-lang-option:disabled {
    cursor: progress;
    opacity: 0.72;
  }

  .landing-lang-name {
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .landing-lang-side {
    flex: 0 0 auto;
    width: 22px;
    display: grid;
    place-items: center;
    color: var(--muted);
  }

  .landing-lang-option.active .landing-lang-side {
    color: var(--accent);
  }

  .landing-lang-code {
    font-size: 9.5px;
    font-weight: 800;
    letter-spacing: 0.05em;
    opacity: 0.75;
  }

  .landing-spinner {
    width: 14px;
    height: 14px;
    border-radius: 50%;
    border: 2px solid var(--border-strong);
    border-top-color: var(--accent);
    animation: landingSpin 0.7s linear infinite;
  }

  @keyframes landingSpin {
    to {
      transform: rotate(360deg);
    }
  }

  /* ---------- Héro et démo interactive ---------- */

  .landing-hero {
    display: grid;
    grid-template-columns: minmax(0, 0.86fr) minmax(0, 1.14fr);
    align-items: start;
    gap: 32px;
    padding: 6px 0 2px;
  }

  .landing-hero-copy h2 {
    margin: 0;
    max-width: 560px;
    font-size: clamp(2.25rem, 4.5vw, 3.5rem);
    line-height: 1.04;
    letter-spacing: -0.045em;
  }

  .landing-lead {
    margin: 18px 0 0;
    max-width: 520px;
    color: var(--text-soft);
    font-size: clamp(14.5px, 1.35vw, 16.5px);
    line-height: 1.62;
  }

  .landing-cta {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 11px 14px;
    margin-top: 24px;
  }

  .landing-cta-main {
    min-height: 52px;
    padding: 0 22px;
    border-radius: 14px;
    font-size: 14.5px;
    text-decoration: none;
    white-space: nowrap;
  }

  .landing-install-btn {
    min-height: 52px;
    padding: 0 18px;
    border-radius: 14px;
    font-size: 13px;
    gap: 8px;
    white-space: nowrap;
  }

  .landing-cta-note {
    max-width: 250px;
    color: var(--muted);
    font-size: 11.5px;
    line-height: 1.45;
  }

  .landing-trust {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    margin: 19px 0 0;
    color: var(--muted);
    font-size: 12px;
    font-weight: 600;
  }

  .landing-trust svg {
    color: var(--good);
    flex: 0 0 auto;
  }

  .demo-shell {
    position: relative;
    min-width: 0;
    border: 1px solid var(--border);
    border-radius: 24px;
    background: var(--surface);
    box-shadow: var(--shadow);
    overflow: hidden;
  }

  .demo-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 13px 16px;
    border-bottom: 1px solid var(--border);
    background: color-mix(in srgb, var(--surface-2) 72%, transparent);
  }

  .demo-title-wrap {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }

  .demo-title-wrap h3 {
    margin: 0;
    font-size: 12.5px;
    font-weight: 750;
    letter-spacing: -0.01em;
  }

  .demo-live-dot {
    flex: 0 0 auto;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--good);
    box-shadow: 0 0 0 4px var(--good-soft);
    animation: demoPulse 2.2s ease-in-out infinite;
  }

  @keyframes demoPulse {
    0%,
    100% {
      box-shadow: 0 0 0 3px var(--good-soft);
    }
    50% {
      box-shadow: 0 0 0 5px var(--good-soft);
    }
  }

  .demo-badge {
    flex: 0 0 auto;
    padding: 4px 8px;
    border: 1px solid var(--border);
    border-radius: 999px;
    background: var(--surface);
    color: var(--muted);
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 0.03em;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .demo-presets {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    padding: 12px 16px 0;
  }

  .demo-preset {
    padding: 6px 10px;
    border: 1px solid var(--border);
    border-radius: 999px;
    background: var(--surface-2);
    color: var(--text-soft);
    font-size: 11px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    cursor: pointer;
    transition:
      border-color 0.14s ease,
      background 0.14s ease,
      color 0.14s ease,
      transform 0.14s ease;
  }

  .demo-preset:hover {
    border-color: var(--accent);
    color: var(--accent);
    transform: translateY(-1px);
  }

  .demo-preset:focus-visible {
    outline: none;
    box-shadow: inset 0 0 0 2px var(--accent);
  }

  .demo-preset.active {
    border-color: var(--accent);
    background: var(--accent-soft);
    color: var(--accent);
  }

  .demo-stage {
    display: grid;
    grid-template-columns: minmax(0, 0.94fr) minmax(0, 1.06fr);
    align-items: center;
    gap: 12px;
    padding: 12px 16px 6px;
  }

  .demo-schematic {
    min-width: 0;
    display: grid;
    place-items: center;
    padding: 8px;
    border: 1px solid var(--border);
    border-radius: 16px;
    background: var(--hero-grad), var(--surface-2);
  }

  .demo-diagram {
    width: 100%;
    max-width: 220px;
    height: auto;
    display: block;
    overflow: visible;
  }

  .wire {
    stroke: var(--wire);
    stroke-width: 2.2;
    stroke-linecap: round;
    fill: none;
  }

  .res {
    fill: var(--surface-2);
    stroke: var(--accent);
    stroke-width: 2.4;
  }

  .term {
    fill: var(--surface);
    stroke: var(--accent);
    stroke-width: 2.2;
  }

  .term.accent {
    stroke: var(--accent-2);
  }

  .node {
    fill: var(--accent-2);
    stroke: var(--surface);
    stroke-width: 2;
  }

  .ground {
    stroke: var(--wire);
    stroke-width: 2.2;
    stroke-linecap: round;
  }

  .tag {
    fill: var(--muted);
    font-size: 11px;
    font-weight: 700;
  }

  .tag.accent {
    fill: var(--accent-2);
  }

  .val {
    fill: var(--text-soft);
    font-size: 11.5px;
    font-weight: 650;
    font-variant-numeric: tabular-nums;
  }

  .val.accent {
    fill: var(--accent-2);
    font-weight: 800;
  }

  .demo-readout {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .demo-readout-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 4px 8px;
  }

  .demo-vout-label {
    color: var(--muted);
    font-size: 9.5px;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  .demo-tol-badge {
    padding: 3px 7px;
    border-radius: 999px;
    background: var(--warn-soft);
    color: var(--warn);
    font-size: 9.5px;
    font-weight: 750;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .demo-vout {
    font-size: clamp(1.65rem, 2.5vw, 2.15rem);
    line-height: 1.08;
    letter-spacing: -0.045em;
    font-variant-numeric: tabular-nums;
  }

  .demo-fraction {
    color: var(--muted);
    font-size: 10.5px;
    font-weight: 650;
    font-variant-numeric: tabular-nums;
  }

  .demo-meter {
    margin-top: 9px;
  }

  .demo-meter-track {
    position: relative;
    height: 8px;
    border-radius: 999px;
    background: var(--surface-3);
  }

  .demo-meter-fill {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    border-radius: 999px;
    background: linear-gradient(90deg, var(--accent), var(--accent-2));
    transition: width 130ms ease;
  }

  .demo-meter-range {
    position: absolute;
    top: -2px;
    bottom: -2px;
    border: 1px solid var(--warn);
    border-radius: 999px;
    background: color-mix(in srgb, var(--warn) 20%, transparent);
    transition:
      left 130ms ease,
      width 130ms ease;
  }

  .demo-meter-scale {
    display: flex;
    justify-content: space-between;
    margin-top: 4px;
    color: var(--muted);
    font-size: 9px;
    font-variant-numeric: tabular-nums;
  }

  .demo-range {
    margin: 5px 0 0;
    color: var(--text-soft);
    font-size: 10.5px;
    line-height: 1.4;
    font-variant-numeric: tabular-nums;
  }

  .demo-controls {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-top: 6px;
    padding: 11px 16px 12px;
    border-top: 1px solid var(--border);
    background: color-mix(in srgb, var(--surface-2) 55%, transparent);
  }

  .demo-vcc-row {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }

  .demo-control-label {
    flex: 0 0 42px;
    color: var(--muted);
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 0.05em;
    text-transform: uppercase;
  }

  .demo-vcc-options {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
    min-width: 0;
  }

  .demo-vcc-btn {
    padding: 5px 8px;
    border: 1px solid var(--border);
    border-radius: 8px;
    background: var(--surface);
    color: var(--text-soft);
    font-size: 11px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    cursor: pointer;
    transition:
      border-color 0.14s ease,
      background 0.14s ease,
      color 0.14s ease;
  }

  .demo-vcc-btn:hover {
    border-color: var(--accent);
    color: var(--accent);
  }

  .demo-vcc-btn:focus-visible {
    outline: none;
    box-shadow: inset 0 0 0 2px var(--accent);
  }

  .demo-vcc-btn.active {
    border-color: var(--accent);
    background: var(--accent-soft);
    color: var(--accent);
  }

  .demo-slider-row {
    display: grid;
    grid-template-columns: 42px minmax(0, 1fr) 62px;
    align-items: center;
    gap: 8px;
    cursor: pointer;
  }

  .demo-slider-row input[type='range'] {
    width: 100%;
    height: 22px;
    margin: 0;
    accent-color: var(--accent);
    cursor: pointer;
  }

  .demo-slider-row output {
    color: var(--text);
    font-size: 11px;
    font-weight: 750;
    text-align: right;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .demo-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 10px 14px;
    padding: 0 16px 15px;
  }

  .demo-hint {
    margin: 0;
    max-width: 255px;
    color: var(--muted);
    font-size: 10.5px;
    line-height: 1.4;
  }

  .demo-cta {
    min-height: 40px;
    padding: 0 13px;
    border-radius: 11px;
    font-size: 12px;
    text-decoration: none;
    white-space: nowrap;
    gap: 6px;
  }

  /* ---------- Fonctionnalités ---------- */

  .landing-section-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 10px 24px;
  }

  .landing-section-head h2 {
    margin: 0;
    font-size: clamp(21px, 2.2vw, 26px);
    letter-spacing: -0.03em;
    line-height: 1.15;
  }

  .landing-section-sub {
    margin: 8px 0 0;
    max-width: 620px;
    color: var(--text-soft);
    font-size: 13px;
    line-height: 1.5;
  }

  .landing-feature-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 15px;
    margin-top: 19px;
  }

  .landing-feature {
    padding: 19px;
    border-radius: 17px;
    transition:
      transform 0.16s ease,
      border-color 0.16s ease;
  }

  .landing-feature:hover {
    transform: translateY(-2px);
    border-color: var(--border-strong);
  }

  .landing-feature-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }

  .landing-feature-icon {
    display: grid;
    place-items: center;
    width: 38px;
    height: 38px;
    border-radius: 12px;
    background: var(--accent-soft);
    color: var(--accent);
    transition: transform 0.16s ease;
  }

  .landing-feature:hover .landing-feature-icon {
    transform: scale(1.06);
  }

  .landing-feature-tag {
    padding: 4px 7px;
    border: 1px solid var(--border);
    border-radius: 7px;
    background: var(--surface-2);
    color: var(--muted);
    font-size: 9.5px;
    font-weight: 800;
    letter-spacing: 0.03em;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .landing-feature h3 {
    margin: 13px 0 6px;
    font-size: 15px;
    letter-spacing: -0.015em;
  }

  .landing-feature p {
    margin: 0;
    color: var(--text-soft);
    font-size: 12.5px;
    line-height: 1.55;
  }

  .landing-cta-band {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 16px 24px;
    padding: 25px 27px;
    background: var(--hero-grad), var(--surface);
  }

  .landing-cta-band h2 {
    margin: 0;
    font-size: clamp(21px, 2.4vw, 28px);
    letter-spacing: -0.03em;
  }

  .landing-cta-band p {
    margin: 6px 0 0;
    color: var(--muted);
    font-size: 12px;
  }

  @media (max-width: 1020px) {
    .landing-hero {
      grid-template-columns: 1fr;
      gap: 24px;
    }

    .landing-hero-copy h2 {
      max-width: 700px;
    }

    .landing-lead {
      max-width: 680px;
    }

    .demo-shell {
      width: 100%;
      max-width: 640px;
    }

    .landing-feature-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media (max-width: 640px) {
    .landing-topbar {
      padding: 16px 14px 4px;
    }

    .landing-main {
      padding: 12px 14px 32px;
      gap: 22px;
    }

    .landing-onboarding {
      padding: 16px;
    }

    .landing-onboarding h2 {
      font-size: 18px;
    }

    .landing-lang-grid {
      grid-template-columns: repeat(auto-fill, minmax(128px, 1fr));
      gap: 6px;
      margin-top: 12px;
    }

    .landing-lang-option {
      min-height: 44px;
      padding: 6px 9px 6px 11px;
      font-size: 12px;
    }

    .landing-hero {
      padding-top: 4px;
      gap: 20px;
    }

    .landing-hero-copy h2 {
      font-size: clamp(2rem, 10.5vw, 2.75rem);
    }

    .landing-lead {
      margin-top: 14px;
      font-size: 14.5px;
    }

    .landing-cta-main,
    .landing-install-btn {
      width: 100%;
    }

    .landing-cta-note {
      max-width: none;
    }

    .demo-head {
      padding: 11px 13px;
    }

    .demo-presets {
      padding: 10px 13px 0;
    }

    .demo-stage {
      grid-template-columns: 1fr;
      gap: 8px;
      padding: 10px 13px 5px;
    }

    .demo-schematic {
      padding: 6px;
    }

    .demo-diagram {
      max-width: 196px;
    }

    .demo-readout {
      padding: 0 4px 3px;
    }

    .demo-controls {
      padding: 10px 13px 11px;
    }

    .demo-slider-row {
      grid-template-columns: 38px minmax(0, 1fr) 58px;
      gap: 7px;
    }

    .demo-vcc-row {
      gap: 6px;
    }

    .demo-control-label {
      flex-basis: 38px;
    }

    .demo-foot {
      padding: 0 13px 13px;
    }

    .demo-hint {
      max-width: none;
    }

    .demo-cta {
      width: 100%;
    }

    .landing-feature-grid {
      grid-template-columns: 1fr;
    }

    .landing-feature {
      padding: 17px;
    }

    .landing-cta-band {
      padding: 20px 18px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .demo-live-dot {
      animation: none;
    }

    .demo-meter-fill,
    .demo-meter-range,
    .demo-preset,
    .demo-vcc-btn,
    .landing-lang-option,
    .landing-feature,
    .landing-feature-icon {
      transition: none;
    }
  }
</style>
