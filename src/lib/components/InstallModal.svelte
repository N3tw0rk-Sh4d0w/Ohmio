<script lang="ts">
  import { t } from '../i18n.svelte';
  import type { InstallPlatform } from '../install.svelte';

  interface Props {
    platform: InstallPlatform;
    onclose: () => void;
  }

  let { platform, onclose }: Props = $props();

  const ORDER: InstallPlatform[] = ['ios', 'android', 'desktop'];

  const steps = $derived(
    ORDER.map((id) => ({ id }))
      .sort((a, b) => Number(b.id === platform) - Number(a.id === platform)),
  );
</script>

<svelte:window onkeydown={(event) => event.key === 'Escape' && onclose()} />

<div class="modal-layer">
  <button
    type="button"
    class="modal-backdrop-btn"
    aria-label={t('Fermer')}
    onclick={onclose}
  ></button>
  <dialog open class="modal-card install-card" aria-labelledby="install-title">
    <div class="modal-head">
      <div>
        <p class="eyebrow">PWA</p>
        <h2 id="install-title">{t('Installer l’application')}</h2>
      </div>
      <button type="button" class="icon-btn" onclick={onclose} aria-label={t('Fermer')}>
        ✕
      </button>
    </div>

    <p class="install-lead">
      {t('Installez Ohmio pour l’utiliser comme une application, même hors-ligne.')}
    </p>

    <ul class="install-steps">
      {#each steps as step (step.id)}
        <li class:featured={step.id === platform}>
          <span class="install-platform-icon" aria-hidden="true">
            {#if step.id === 'ios'}
              <svg viewBox="0 0 20 20" width="18" height="18">
                <rect x="5" y="2" width="10" height="16" rx="2.4" fill="none" stroke="currentColor" stroke-width="1.7" />
                <line x1="8.5" y1="15.2" x2="11.5" y2="15.2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
              </svg>
            {:else if step.id === 'android'}
              <svg viewBox="0 0 20 20" width="18" height="18">
                <rect x="5" y="2" width="10" height="16" rx="2.4" fill="none" stroke="currentColor" stroke-width="1.7" />
                <circle cx="10" cy="15.2" r="0.9" fill="currentColor" />
              </svg>
            {:else}
              <svg viewBox="0 0 20 20" width="18" height="18">
                <rect x="2.5" y="3.5" width="15" height="10.5" rx="1.8" fill="none" stroke="currentColor" stroke-width="1.7" />
                <line x1="7" y1="17" x2="13" y2="17" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
                <line x1="10" y1="14" x2="10" y2="17" stroke="currentColor" stroke-width="1.7" />
              </svg>
            {/if}
          </span>
          <span>
            {#if step.id === 'ios'}
              {t('Sur iPhone / iPad : Partager → « Sur l’écran d’accueil ».')}
            {:else if step.id === 'android'}
              {t('Sur Android : menu ⋮ → « Installer l’application » ou « Ajouter à l’écran d’accueil ».')}
            {:else}
              {t('Sur ordinateur : icône d’installation dans la barre d’adresse (Chrome / Edge).')}
            {/if}
          </span>
        </li>
      {/each}
    </ul>

    <div class="modal-foot">
      <button type="button" class="btn btn-primary btn-small" onclick={onclose}>
        {t('Fermer')}
      </button>
    </div>
  </dialog>
</div>

<style>
  .install-card {
    width: min(600px, 100%);
  }

  .install-lead {
    margin: 0 0 14px;
    color: var(--text-soft);
    font-size: 13.5px;
    line-height: 1.55;
  }

  .install-steps {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .install-steps li {
    display: flex;
    align-items: flex-start;
    gap: 11px;
    padding: 11px 13px;
    border: 1px solid var(--border);
    border-radius: 12px;
    background: var(--surface-2);
    color: var(--text-soft);
    font-size: 13px;
    line-height: 1.5;
  }

  .install-steps li.featured {
    border-color: var(--accent);
    background: var(--accent-soft);
    color: var(--text);
  }

  .install-platform-icon {
    flex: 0 0 auto;
    width: 30px;
    height: 30px;
    display: grid;
    place-items: center;
    border-radius: 9px;
    background: var(--surface);
    color: var(--accent);
  }

  .modal-foot {
    justify-content: flex-end;
  }
</style>
