<script lang="ts">
  import { onMount } from 'svelte';
  import { appState, type ThemePref } from './lib/appState.svelte';
  import CalculatorApp from './lib/components/CalculatorApp.svelte';
  import Landing from './lib/components/Landing.svelte';
  import LanguageOnboarding from './lib/components/LanguageOnboarding.svelte';
  import { hasSavedLocale, htmlLang, i18nState, t } from './lib/i18n.svelte';
  import { pageFromLocation, pathForPage, type Page } from './lib/route';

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

  function initialPage(): Page {
    if (typeof window === 'undefined') return 'home';
    return pageFromLocation(window.location.pathname, window.location.hash);
  }

  function initialResolvedTheme(): 'light' | 'dark' {
    if (typeof document === 'undefined') return 'dark';
    return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
  }

  function initialHasSavedLocale(): boolean {
    if (typeof window === 'undefined') return false;
    return (
      hasSavedLocale(readStorage('ohmio-locale')) || hasSavedLocale(readStorage('diviseur-locale'))
    );
  }

  if (typeof window !== 'undefined') {
    const savedTheme = readStorage('ohmio-theme') ?? readStorage('diviseur-theme');
    if (savedTheme === 'light' || savedTheme === 'dark' || savedTheme === 'auto') {
      appState.theme = savedTheme as ThemePref;
    }
  }

  let page = $state<Page>(initialPage());
  let resolvedTheme = $state<'light' | 'dark'>(initialResolvedTheme());
  let showLanguageOnboarding = $state(!initialHasSavedLocale());

  function confirmLocaleChoice(): void {
    writeStorage('ohmio-locale', i18nState.locale);
    showLanguageOnboarding = false;
  }

  function openAppWithDemo(values: {
    vcc: string;
    r1: string;
    r2: string;
    tol: string;
  }): void {
    appState.vcc = values.vcc;
    appState.calc.r1 = values.r1;
    appState.calc.r2 = values.r2;
    appState.calc.tolR1 = values.tol;
    appState.calc.tolR2 = values.tol;
    appState.calc.tolVcc = '0';
    appState.tab = 'calc';
    navigate('app');
  }

  function navigate(next: Page): void {
    if (next === page) return;
    try {
      window.history.pushState(null, '', pathForPage(next));
    } catch {
      // navigation sans état : la page reste fonctionnelle
    }
    page = next;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function openHome(): void {
    navigate('home');
  }

  function openApp(): void {
    navigate('app');
  }

  function toggleTheme(): void {
    appState.theme = resolvedTheme === 'dark' ? 'light' : 'dark';
  }

  onMount(() => {
    page = pageFromLocation(window.location.pathname, window.location.hash);
    const onPopState = (): void => {
      page = pageFromLocation(window.location.pathname, window.location.hash);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  });

  $effect(() => {
    if (typeof window === 'undefined') return;
    const locale = i18nState.locale;
    // La langue n'est enregistrée qu'après validation de l'écran d'accueil.
    if (!showLanguageOnboarding) writeStorage('ohmio-locale', locale);
    document.documentElement.lang = htmlLang();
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
</script>

{#if showLanguageOnboarding}
  <LanguageOnboarding
    oncontinue={confirmLocaleChoice}
    {resolvedTheme}
    ontoggletheme={toggleTheme}
  />
{:else if page === 'home'}
  <Landing
    onopen={openApp}
    onopenwith={openAppWithDemo}
    {resolvedTheme}
    ontoggletheme={toggleTheme}
  />
{:else}
  <CalculatorApp onhome={openHome} {resolvedTheme} ontoggletheme={toggleTheme} />
{/if}
