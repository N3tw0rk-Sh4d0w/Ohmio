<script lang="ts">
  import { tick } from 'svelte';
  import {
    i18nState,
    LOCALES,
    LOCALE_META,
    setLocale,
    t,
    type Locale,
  } from '../i18n.svelte';

  let open = $state(false);
  let loading = $state<Locale | null>(null);
  let failed = $state(false);
  let root: HTMLDivElement | undefined = $state();
  let trigger: HTMLButtonElement | undefined = $state();
  let panel: HTMLDivElement | undefined = $state();

  const current = $derived(LOCALE_META[i18nState.locale]);

  function optionButtons(): HTMLButtonElement[] {
    if (!panel) return [];
    return Array.from(panel.querySelectorAll<HTMLButtonElement>('.lang-option'));
  }

  async function openMenu(): Promise<void> {
    failed = false;
    open = true;
    await tick();
    const active = panel?.querySelector<HTMLButtonElement>('.lang-option[aria-checked="true"]');
    (active ?? optionButtons()[0])?.focus();
  }

  function closeMenu(returnFocus = false): void {
    open = false;
    if (returnFocus) trigger?.focus();
  }

  function toggleMenu(): void {
    if (open) closeMenu(true);
    else void openMenu();
  }

  async function choose(locale: Locale): Promise<void> {
    if (loading !== null) return;
    if (locale === i18nState.locale) {
      closeMenu(true);
      return;
    }
    loading = locale;
    failed = false;
    const ok = await setLocale(locale);
    loading = null;
    if (ok) closeMenu(true);
    else failed = true;
  }

  function onWindowPointerDown(event: PointerEvent): void {
    if (!open) return;
    const target = event.target as Node | null;
    if (root && target && !root.contains(target)) closeMenu();
  }

  function onWindowKeydown(event: KeyboardEvent): void {
    if (!open) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeMenu(true);
      return;
    }
    const items = optionButtons();
    const index = items.indexOf(document.activeElement as HTMLButtonElement);
    if (index === -1) return;
    let next = -1;
    if (event.key === 'ArrowDown') next = (index + 1) % items.length;
    else if (event.key === 'ArrowUp') next = (index - 1 + items.length) % items.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = items.length - 1;
    else if (event.key === 'Tab') {
      closeMenu();
      return;
    }
    if (next >= 0) {
      event.preventDefault();
      items[next].focus();
    }
  }
</script>

<svelte:window onpointerdown={onWindowPointerDown} onkeydown={onWindowKeydown} />

<div class="lang-menu" bind:this={root}>
  <button
    bind:this={trigger}
    type="button"
    class="icon-btn lang-btn lang-trigger"
    onclick={toggleMenu}
    aria-label={t('Choisir la langue')}
    aria-haspopup="menu"
    aria-expanded={open}
    aria-controls="lang-menu-panel"
    title={t('Langue : {language}', { language: current.native })}
  >
    <span aria-hidden="true">{current.short}</span>
  </button>

  {#if open}
    <div
      bind:this={panel}
      id="lang-menu-panel"
      class="lang-menu-panel"
      role="menu"
      aria-label={t('Choisir la langue')}
    >
      <p class="lang-menu-title" aria-hidden="true">{t('Choisir la langue')}</p>
      <div class="lang-menu-list">
        {#each LOCALES as locale (locale)}
          {@const meta = LOCALE_META[locale]}
          <button
            type="button"
            role="menuitemradio"
            aria-checked={locale === i18nState.locale}
            class="lang-option"
            class:active={locale === i18nState.locale}
            disabled={loading !== null}
            aria-busy={loading === locale}
            onclick={() => choose(locale)}
          >
            <span class="lang-option-name" lang={meta.htmlLang}>{meta.native}</span>
            <span class="lang-option-side" aria-hidden="true">
              {#if loading === locale}
                <span class="lang-spinner"></span>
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
                <span class="lang-code">{meta.short}</span>
              {/if}
            </span>
          </button>
        {/each}
      </div>
      {#if failed}
        <p class="lang-menu-error" role="alert">{t('Impossible de charger cette langue.')}</p>
      {/if}
    </div>
  {/if}
</div>
