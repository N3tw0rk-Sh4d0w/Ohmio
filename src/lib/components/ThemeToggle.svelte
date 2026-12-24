<script lang="ts">
  import { t } from '../i18n.svelte';

  interface Props {
    resolvedTheme: 'light' | 'dark';
    ontoggle: () => void;
  }

  let { resolvedTheme, ontoggle }: Props = $props();
</script>

<button
  type="button"
  class="icon-btn"
  onclick={ontoggle}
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
