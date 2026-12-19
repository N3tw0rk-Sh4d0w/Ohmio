<script lang="ts">
  import { onMount } from 'svelte';
  import { appState, loadHistory, showToast, type ThemePref } from './lib/appState.svelte';
  import CalculatorTab from './lib/components/CalculatorTab.svelte';
  import HelpModal from './lib/components/HelpModal.svelte';
  import HistoryModal from './lib/components/HistoryModal.svelte';
  import Logo from './lib/components/Logo.svelte';
  import SynthesisTab from './lib/components/SynthesisTab.svelte';
  import { i18nState, t, toggleLocale } from './lib/i18n.svelte';
  import { applyShareFromLocation, copyShareLink } from './lib/share';

  let resolvedTheme = $state<'light' | 'dark'>('dark');
  let historyOpen = $state(false);
  let helpOpen = $state(false);

  const PRECISIONS = [4, 6, 8, 10, 12];

  function readStorage(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function writeStorage(key: string, value: string): void {
    try {
      localStorage.setItem(key, value);
    } catch {
      // stockage indisponible : les préférences restent en mémoire
    }
  }

  onMount(() => {
    loadHistory();
    const shared = applyShareFromLocation();
    if (shared) {
      showToast(t('Configuration partagée chargée depuis le lien.'));
    } else {
      const savedTheme = readStorage('ohmio-theme') ?? readStorage('diviseur-theme');
      if (savedTheme === 'light' || savedTheme === 'dark' || savedTheme === 'auto') {
        appState.theme = savedTheme as ThemePref;
      }
      const savedPrecision = Number(readStorage('ohmio-precision') ?? readStorage('diviseur-precision'));
      if (PRECISIONS.includes(savedPrecision)) {
        appState.precision = savedPrecision;
      }
    }
  });

  $effect(() => {
    if (typeof window === 'undefined') return;
    writeStorage('ohmio-locale', i18nState.locale);
    document.documentElement.lang = i18nState.locale;
    document.title = t('Ohmio — Calculateur exact de pont diviseur');
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (description) {
      description.content = t(
        'Ohmio — calculateur exact de pont diviseur de tension : Vout, tolérances pire cas, charge, puissances et synthèse E-series. Hors-ligne, pour PC et mobile.',
      );
    }
  });

  $effect(() => {
    if (typeof window === 'undefined') return;
    const pref = appState.theme;
    const media = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = (): void => {
      const resolved: 'light' | 'dark' =
        pref === 'auto' ? (media.matches ? 'dark' : 'light') : pref;
      resolvedTheme = resolved;
      document.documentElement.dataset.theme = resolved;
      document.documentElement.style.colorScheme = resolved;
      const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
      if (meta) meta.content = resolved === 'dark' ? '#11151c' : '#f2f5fb';
    };

    applyTheme();
    writeStorage('ohmio-theme', pref);

    const onChange = (): void => {
      if (appState.theme === 'auto') applyTheme();
    };
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  });

  $effect(() => {
    if (typeof window === 'undefined') return;
    writeStorage('ohmio-precision', String(appState.precision));
  });

  function toggleTheme(): void {
    appState.theme = resolvedTheme === 'dark' ? 'light' : 'dark';
  }
</script>

<div class="app">
  <header class="topbar">
    <div class="brand">
      <div class="brand-icon">
        <Logo />
      </div>
      <div class="brand-text">
        <h1>Ohmio</h1>
        <p>{t('Pont diviseur · exact & hors-ligne')}</p>
      </div>
    </div>

    <nav class="tabs" aria-label={t('Navigation principale')}>
      <button
        type="button"
        class:active={appState.tab === 'synth'}
        aria-current={appState.tab === 'synth' ? 'page' : undefined}
        onclick={() => (appState.tab = 'synth')}
      >
        {t('Trouver R1 / R2')}
      </button>
      <button
        type="button"
        class:active={appState.tab === 'calc'}
        aria-current={appState.tab === 'calc' ? 'page' : undefined}
        onclick={() => (appState.tab = 'calc')}
      >
        {t('Calcul Vout')}
      </button>
    </nav>

    <div class="topbar-actions">
      <label class="precision-control" title={t('Nombre de chiffres significatifs affichés')}>
        <span class="precision-label">{t('Précision')}</span>
        <span class="select-wrap compact">
          <select bind:value={appState.precision} aria-label={t("Précision d'affichage")}>
            {#each PRECISIONS as p}
              <option value={p}>{t('{n} chiffres', { n: p })}</option>
            {/each}
          </select>
        </span>
      </label>

      <button
        type="button"
        class="icon-btn"
        onclick={() => (helpOpen = true)}
        aria-label={t("Ouvrir l'aide")}
        title={t('Aide & pédagogie')}
      >
        <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true">
          <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2" />
          <path d="M9.6 9.3a2.5 2.5 0 1 1 3.7 2.2c-.8.5-1.3 1-1.3 1.9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          <circle cx="12" cy="16.8" r="1.1" fill="currentColor" />
        </svg>
      </button>

      <button
        type="button"
        class="icon-btn history-btn"
        onclick={() => (historyOpen = true)}
        aria-label={t("Ouvrir l'historique ({n} entrées)", { n: appState.history.length })}
        title={t('Historique local')}
      >
        <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true">
          <path d="M4 12a8 8 0 1 0 2.4-5.7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          <path d="M4 4.5V9h4.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M12 7.5V12l3 1.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
        {#if appState.history.length > 0}
          <span class="icon-badge">{appState.history.length > 9 ? '9+' : appState.history.length}</span>
        {/if}
      </button>

      <button
        type="button"
        class="icon-btn"
        onclick={copyShareLink}
        aria-label={t('Copier le lien de partage')}
        title={t('Copier le lien de partage')}
      >
        <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true">
          <path d="M10 14a4.2 4.2 0 0 0 6 0l3.3-3.3a4.2 4.2 0 0 0-6-6L11.7 6.3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          <path d="M14 10a4.2 4.2 0 0 0-6 0l-3.3 3.3a4.2 4.2 0 0 0 6 6l1.6-1.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        </svg>
      </button>

      <button
        type="button"
        class="icon-btn lang-btn"
        onclick={toggleLocale}
        aria-label={t(i18nState.locale === 'fr' ? 'Passer en anglais' : 'Passer en français')}
        title={t(i18nState.locale === 'fr' ? 'Passer en anglais' : 'Passer en français')}
      >
        <span aria-hidden="true">{i18nState.locale === 'fr' ? 'EN' : 'FR'}</span>
      </button>

      <button
        type="button"
        class="icon-btn"
        onclick={toggleTheme}
        aria-label={t(resolvedTheme === 'dark' ? 'Passer en thème clair' : 'Passer en thème sombre')}
        title={t(resolvedTheme === 'dark' ? 'Thème clair' : 'Thème sombre')}
      >
        {#if resolvedTheme === 'dark'}
          <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true">
            <circle cx="12" cy="12" r="4.2" fill="currentColor" />
            <g stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <line x1="12" y1="2.5" x2="12" y2="4.5" />
              <line x1="12" y1="19.5" x2="12" y2="21.5" />
              <line x1="2.5" y1="12" x2="4.5" y2="12" />
              <line x1="19.5" y1="12" x2="21.5" y2="12" />
              <line x1="5.3" y1="5.3" x2="6.7" y2="6.7" />
              <line x1="17.3" y1="17.3" x2="18.7" y2="18.7" />
              <line x1="5.3" y1="18.7" x2="6.7" y2="17.3" />
              <line x1="17.3" y1="6.7" x2="18.7" y2="5.3" />
            </g>
          </svg>
        {:else}
          <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true">
            <path
              d="M20.2 14.4A8.5 8.5 0 0 1 9.6 3.8a8.5 8.5 0 1 0 10.6 10.6Z"
              fill="currentColor"
            />
          </svg>
        {/if}
      </button>
    </div>
  </header>

  <main class="main">
    {#if appState.tab === 'synth'}
      <SynthesisTab />
    {:else}
      <CalculatorTab />
    {/if}
  </main>

  <footer class="footer">
    <p>
      <span class="footer-dot"></span>
      {t('Calcul exact par fractions · fonctionne hors-ligne · installable sur PC et mobile')}
    </p>
  </footer>

  {#if historyOpen}
    <HistoryModal onclose={() => (historyOpen = false)} />
  {/if}
  {#if helpOpen}
    <HelpModal onclose={() => (helpOpen = false)} />
  {/if}

  {#if appState.toast}
    <div class="toast" role="status">{appState.toast}</div>
  {/if}
</div>
