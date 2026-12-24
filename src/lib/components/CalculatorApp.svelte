<script lang="ts">
  import { onMount } from 'svelte';
  import { appState, loadHistory, showToast } from '../appState.svelte';
  import CalculatorTab from './CalculatorTab.svelte';
  import HelpModal from './HelpModal.svelte';
  import HistoryModal from './HistoryModal.svelte';
  import LanguageMenu from './LanguageMenu.svelte';
  import Logo from './Logo.svelte';
  import ThemeToggle from './ThemeToggle.svelte';
  import SynthesisTab from './SynthesisTab.svelte';
  import { t } from '../i18n.svelte';
  import { applyShareFromLocation, copyShareLink } from '../share';

  interface Props {
    onhome: () => void;
    resolvedTheme: 'light' | 'dark';
    ontoggletheme: () => void;
  }

  let { onhome, resolvedTheme, ontoggletheme }: Props = $props();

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

  async function restoreSession(): Promise<void> {
    loadHistory();
    const shared = await applyShareFromLocation();
    if (shared) {
      showToast(t('Configuration partagée chargée depuis le lien.'));
    } else {
      const savedPrecision = Number(readStorage('ohmio-precision') ?? readStorage('diviseur-precision'));
      if (PRECISIONS.includes(savedPrecision)) {
        appState.precision = savedPrecision;
      }
    }
  }

  onMount(() => {
    void restoreSession();
  });

  $effect(() => {
    if (typeof window === 'undefined') return;
    writeStorage('ohmio-precision', String(appState.precision));
  });

  function goHome(event: MouseEvent): void {
    event.preventDefault();
    onhome();
  }
</script>

<div class="app">
  <header class="topbar">
    <a class="brand brand-link" href="/" onclick={goHome} title={t('Retour à l’accueil')}>
      <div class="brand-icon">
        <Logo />
      </div>
      <div class="brand-text">
        <h1>Ohmio</h1>
        <p>{t('Pont diviseur · exact & hors-ligne')}</p>
      </div>
    </a>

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

      <LanguageMenu />

      <ThemeToggle {resolvedTheme} ontoggle={ontoggletheme} />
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

<style>
  .brand-link {
    color: inherit;
    text-decoration: none;
  }
</style>
