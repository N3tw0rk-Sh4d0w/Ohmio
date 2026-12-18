<script lang="ts">
  import {
    appState,
    clearHistory,
    restoreHistory,
    type HistoryEntry,
  } from '../appState.svelte';

  let { onclose }: { onclose: () => void } = $props();

  function formatDate(timestamp: number): string {
    try {
      return new Date(timestamp).toLocaleString('fr-FR', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return new Date(timestamp).toLocaleString();
    }
  }

  function handleRestore(entry: HistoryEntry): void {
    restoreHistory(entry);
    onclose();
  }
</script>

<svelte:window onkeydown={(event) => event.key === 'Escape' && onclose()} />

<div class="modal-layer">
  <button type="button" class="modal-backdrop-btn" aria-label="Fermer l'historique" onclick={onclose}></button>
  <dialog open class="modal-card" aria-labelledby="history-title">
    <div class="modal-head">
      <div>
        <p class="eyebrow">Mémoire locale</p>
        <h2 id="history-title">Historique</h2>
      </div>
      <button type="button" class="icon-btn" onclick={onclose} aria-label="Fermer">✕</button>
    </div>

    {#if appState.history.length === 0}
      <div class="empty-state modal-empty">
        <p class="empty-title">Aucun calcul enregistré</p>
        <p>
          Utilisez « Enregistrer » dans le calculateur ou « Utiliser » dans la synthèse pour conserver
          une configuration ici. Les entrées restent sur cet appareil.
        </p>
      </div>
    {:else}
      <div class="history-list">
        {#each appState.history as entry (entry.id)}
          <article class="history-item">
            <div class="history-main">
              <p class="history-title">{entry.title}</p>
              <p class="history-subtitle">{entry.subtitle}</p>
              <p class="history-date">{formatDate(entry.createdAt)}</p>
            </div>
            <button type="button" class="btn btn-ghost btn-small" onclick={() => handleRestore(entry)}>
              Recharger
            </button>
          </article>
        {/each}
      </div>
    {/if}

    <div class="modal-foot">
      <button
        type="button"
        class="btn btn-ghost btn-small"
        onclick={clearHistory}
        disabled={appState.history.length === 0}
      >
        Tout effacer
      </button>
      <button type="button" class="btn btn-primary btn-small" onclick={onclose}>Fermer</button>
    </div>
  </dialog>
</div>
