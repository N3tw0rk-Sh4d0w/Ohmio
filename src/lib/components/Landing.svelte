<script lang="ts">
  import {
    i18nState,
    LOCALES,
    LOCALE_META,
    localizeDecimal,
    setLocale,
    t,
    type Locale,
  } from '../i18n.svelte';
  import Logo from './Logo.svelte';
  import ThemeToggle from './ThemeToggle.svelte';

  interface Props {
    onopen: () => void;
    resolvedTheme: 'light' | 'dark';
    ontoggletheme: () => void;
  }

  let { onopen, resolvedTheme, ontoggletheme }: Props = $props();

  let loading = $state<Locale | null>(null);
  let failed = $state(false);

  async function choose(locale: Locale): Promise<void> {
    if (loading !== null || locale === i18nState.locale) return;
    loading = locale;
    failed = false;
    const ok = await setLocale(locale);
    loading = null;
    if (!ok) failed = true;
  }

  function openApp(event: MouseEvent): void {
    event.preventDefault();
    onopen();
  }

  const FEATURES = [
    {
      icon: 'M5 12.5 9 16.5 19 6.5',
      title: 'Calcul exact en fractions',
      text: 'Arithmétique rationnelle BigInt : aucun arrondi binaire avant l’affichage.',
    },
    {
      icon: 'M4 17 17 4l3 3L7 20l-3-3zM8 13l2 2M11 10l2 2M14 7l2 2',
      title: 'Tolérances pire cas',
      text: 'Bornes Vout min et max exactes avec tolérances R1, R2 et VCC séparées, estimation RSS et Monte-Carlo.',
    },
    {
      icon: 'M10.5 17a6.5 6.5 0 1 1 0-13 6.5 6.5 0 0 1 0 13zM15.5 15.5 21 21',
      title: 'Synthèse E-series',
      text: 'Trouvez les couples R1/R2 des séries CEI 60063 (E6 à E96) les plus proches d’une cible.',
    },
    {
      icon: 'M13 2 4 14h7l-1 8 9-12h-7l1-8z',
      title: 'Charge, courants et puissances',
      text: 'Résistance de charge, Thévenin, chute en charge, courants et alertes de dissipation.',
    },
    {
      icon: 'M18 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM6 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM18 21a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4',
      title: 'Code couleur et partage',
      text: 'Code couleur 4/5 anneaux, historique local, lien de partage et export CSV localisé.',
    },
    {
      icon: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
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
      <ThemeToggle {resolvedTheme} ontoggle={ontoggletheme} />
    </div>
  </header>

  <main class="landing-main">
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

      <div class="landing-visual" aria-hidden="true">
        <div class="landing-formula">Vout = VCC × R2 / (R1 + R2)</div>
        <svg class="landing-diagram" viewBox="0 0 360 286">
          <line class="wire" x1="150" y1="24" x2="150" y2="58" />
          <circle class="term" cx="150" cy="20" r="4" />
          <text class="tag" x="130" y="24" text-anchor="end">VCC</text>
          <text class="val" x="130" y="43" text-anchor="end">5 V</text>

          <rect class="res" x="136" y="58" width="28" height="62" rx="5" />
          <line class="wire" x1="150" y1="120" x2="150" y2="156" />
          <text class="tag" x="120" y="85" text-anchor="end">R1</text>
          <text class="val" x="120" y="104" text-anchor="end">10 kΩ</text>

          <circle class="node" cx="150" cy="150" r="6" />
          <line class="wire" x1="150" y1="150" x2="274" y2="150" />
          <circle class="term accent" cx="280" cy="150" r="4" />
          <text class="tag accent" x="290" y="143">Vout</text>
          <text class="val accent" x="290" y="165">{localizeDecimal('3.30508')} V</text>

          <rect class="res" x="136" y="184" width="28" height="62" rx="5" />
          <line class="wire" x1="150" y1="246" x2="150" y2="254" />
          <text class="tag" x="120" y="211" text-anchor="end">R2</text>
          <text class="val" x="120" y="230" text-anchor="end"
            >{localizeDecimal('19.5')} kΩ</text
          >

          <line class="ground" x1="131" y1="254" x2="169" y2="254" />
          <line class="ground" x1="139" y1="263" x2="161" y2="263" />
          <line class="ground" x1="146" y1="272" x2="154" y2="272" />
        </svg>
        <div class="landing-readout">
          <span class="landing-readout-label">Vout</span>
          <strong>{localizeDecimal('3.30508')} V</strong>
          <span class="landing-readout-range">± {localizeDecimal('3.50')} %</span>
        </div>
      </div>
    </section>

    <section class="card landing-languages" aria-labelledby="landing-lang-title">
      <div class="landing-section-head">
        <div>
          <p class="eyebrow">{t('Langue')}</p>
          <h2 id="landing-lang-title">{t('Choisir la langue')}</h2>
          <p class="landing-section-sub">
            {t('L’interface, les aides et les exports s’adaptent immédiatement à votre choix.')}
          </p>
        </div>
        <p class="landing-lang-note">{t('Votre choix est mémorisé sur cet appareil.')}</p>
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
            onclick={() => choose(locale)}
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
    max-width: 1160px;
    margin: 0 auto;
    padding: 22px 28px 46px;
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 30px;
  }

  .landing-hero {
    display: grid;
    grid-template-columns: minmax(0, 1.06fr) minmax(320px, 0.94fr);
    align-items: center;
    gap: 38px;
    padding: 14px 0 4px;
  }

  .landing-hero-copy h2 {
    margin: 0;
    max-width: 680px;
    font-size: clamp(2.35rem, 5vw, 3.75rem);
    line-height: 1.04;
    letter-spacing: -0.045em;
  }

  .landing-lead {
    margin: 18px 0 0;
    max-width: 620px;
    color: var(--text-soft);
    font-size: clamp(15px, 1.4vw, 17px);
    line-height: 1.62;
  }

  .landing-cta {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 12px 16px;
    margin-top: 25px;
  }

  .landing-cta-main {
    min-height: 52px;
    padding: 0 22px;
    border-radius: 14px;
    font-size: 14.5px;
    text-decoration: none;
  }

  .landing-cta-note {
    max-width: 280px;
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

  .landing-visual {
    position: relative;
    min-height: 390px;
    display: grid;
    place-items: center;
    padding: 26px 18px 24px;
    border: 1px solid var(--border);
    border-radius: 26px;
    background: var(--hero-grad), var(--surface);
    box-shadow: var(--shadow);
    overflow: hidden;
  }

  .landing-visual::before {
    content: '';
    position: absolute;
    inset: 0;
    background:
      radial-gradient(circle at 78% 18%, var(--accent-soft), transparent 42%),
      radial-gradient(circle at 18% 84%, var(--accent-soft-2), transparent 45%);
    pointer-events: none;
  }

  .landing-formula {
    position: absolute;
    top: 16px;
    left: 16px;
    z-index: 1;
    padding: 7px 10px;
    border: 1px solid var(--border);
    border-radius: 10px;
    background: color-mix(in srgb, var(--surface) 82%, transparent);
    color: var(--text-soft);
    font-size: 11px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    letter-spacing: 0.01em;
    backdrop-filter: blur(6px);
  }

  .landing-diagram {
    position: relative;
    z-index: 1;
    width: min(100%, 360px);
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
    font-size: 12px;
    font-weight: 700;
  }

  .tag.accent {
    fill: var(--accent-2);
  }

  .val {
    fill: var(--text-soft);
    font-size: 12.5px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }

  .val.accent {
    fill: var(--accent-2);
    font-weight: 800;
  }

  .landing-readout {
    position: absolute;
    right: 16px;
    bottom: 16px;
    z-index: 2;
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 10px 13px;
    border: 1px solid var(--border);
    border-radius: 13px;
    background: color-mix(in srgb, var(--surface) 88%, transparent);
    box-shadow: var(--shadow-sm);
    text-align: right;
    backdrop-filter: blur(8px);
  }

  .landing-readout-label {
    color: var(--muted);
    font-size: 9.5px;
    font-weight: 800;
    letter-spacing: 0.09em;
    text-transform: uppercase;
  }

  .landing-readout strong {
    font-size: 18px;
    letter-spacing: -0.02em;
    font-variant-numeric: tabular-nums;
  }

  .landing-readout-range {
    color: var(--warn);
    font-size: 11px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }

  .landing-languages {
    padding: 24px;
  }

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

  .landing-lang-note {
    margin: 0;
    padding-top: 2px;
    color: var(--muted);
    font-size: 11.5px;
    line-height: 1.4;
  }

  .landing-lang-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 8px;
    margin-top: 19px;
  }

  .landing-lang-option {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    min-height: 46px;
    padding: 7px 11px 7px 13px;
    border: 1px solid var(--border);
    border-radius: 12px;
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

  .landing-feature-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 15px;
    margin-top: 19px;
  }

  .landing-feature {
    padding: 19px;
    border-radius: 17px;
    transition: transform 0.16s ease, border-color 0.16s ease;
  }

  .landing-feature:hover {
    transform: translateY(-2px);
    border-color: var(--border-strong);
  }

  .landing-feature-icon {
    display: grid;
    place-items: center;
    width: 38px;
    height: 38px;
    border-radius: 12px;
    background: var(--accent-soft);
    color: var(--accent);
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

  @media (max-width: 960px) {
    .landing-hero {
      grid-template-columns: 1fr;
      gap: 26px;
    }

    .landing-visual {
      max-width: 500px;
      width: 100%;
      margin: 0 auto;
      min-height: 350px;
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

    .landing-hero {
      padding-top: 6px;
    }

    .landing-hero-copy h2 {
      font-size: clamp(2rem, 10.5vw, 2.75rem);
    }

    .landing-lead {
      margin-top: 14px;
      font-size: 14.5px;
    }

    .landing-cta-main {
      width: 100%;
    }

    .landing-cta-note {
      max-width: none;
    }

    .landing-visual {
      min-height: 320px;
      padding: 52px 8px 60px;
      border-radius: 21px;
    }

    .landing-formula {
      top: 12px;
      left: 12px;
      font-size: 10px;
    }

    .landing-readout {
      right: 12px;
      bottom: 12px;
      padding: 8px 11px;
    }

    .landing-readout strong {
      font-size: 16px;
    }

    .landing-languages {
      padding: 18px;
    }

    .landing-lang-grid {
      grid-template-columns: repeat(auto-fill, minmax(132px, 1fr));
      gap: 7px;
    }

    .landing-lang-option {
      min-height: 44px;
      padding: 6px 9px 6px 11px;
      font-size: 12.5px;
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
</style>
