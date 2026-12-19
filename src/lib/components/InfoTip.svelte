<script module lang="ts">
  let nextId = 0;
</script>

<script lang="ts">
  import { tick } from 'svelte';
  import { t } from '../i18n.svelte';

  interface Props {
    title: string;
    paragraphs: string[];
  }

  let { title, paragraphs }: Props = $props();
  const id = `info-tip-${++nextId}`;

  let root = $state<HTMLSpanElement | null>(null);
  let trigger = $state<HTMLButtonElement | null>(null);
  let bubble = $state<HTMLDivElement | null>(null);
  let hovered = $state(false);
  let pinned = $state(false);
  let visible = $state(false);
  let left = $state(0);
  let top = $state(0);

  const open = $derived(hovered || pinned);
  const ariaLabel = $derived(t('Plus d’informations : {title}', { title }));

  function enter(): void {
    hovered = true;
  }

  function leave(): void {
    hovered = false;
  }

  function toggle(): void {
    if (pinned) {
      pinned = false;
      hovered = false;
      visible = false;
    } else {
      pinned = true;
    }
  }

  function close(): void {
    pinned = false;
    hovered = false;
    visible = false;
  }

  async function place(): Promise<void> {
    await tick();
    if (!trigger || !bubble) return;
    const rect = trigger.getBoundingClientRect();
    const tip = bubble.getBoundingClientRect();
    const margin = 10;
    const gap = 9;
    const maxLeft = Math.max(margin, window.innerWidth - tip.width - margin);
    left = Math.max(margin, Math.min(rect.left + rect.width / 2 - tip.width / 2, maxLeft));
    const below = rect.bottom + gap;
    top =
      below + tip.height <= window.innerHeight - margin
        ? below
        : Math.max(margin, rect.top - tip.height - gap);
    visible = true;
  }

  $effect(() => {
    if (!open) {
      visible = false;
      return;
    }

    void place();

    const reposition = (): void => {
      visible = false;
      void place();
    };
    const onPointerDown = (event: PointerEvent): void => {
      if (!root || !(event.target instanceof Node)) return;
      if (!root.contains(event.target)) close();
    };
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key !== 'Escape') return;
      close();
      trigger?.focus();
    };

    window.addEventListener('resize', reposition);
    window.addEventListener('scroll', reposition, true);
    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('resize', reposition);
      window.removeEventListener('scroll', reposition, true);
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('keydown', onKeyDown);
    };
  });
</script>

<span class="info-tip" role="group" bind:this={root} onpointerenter={enter} onpointerleave={leave}>
  <button
    type="button"
    class="info-trigger"
    bind:this={trigger}
    aria-label={ariaLabel}
    aria-describedby={open ? id : undefined}
    aria-expanded={open}
    aria-controls={id}
    onclick={toggle}
  >?</button>
  {#if open}
    <div
      id={id}
      class="info-bubble"
      role="tooltip"
      bind:this={bubble}
      style:left={`${left}px`}
      style:top={`${top}px`}
      style:visibility={visible ? 'visible' : 'hidden'}
    >
      <p class="info-bubble-title">{title}</p>
      {#each paragraphs as paragraph}
        <p class="info-bubble-text">{paragraph}</p>
      {/each}
    </div>
  {/if}
</span>

<style>
  .info-tip {
    display: inline-flex;
    align-items: center;
    flex: 0 0 auto;
  }

  .info-trigger {
    display: inline-grid;
    place-items: center;
    width: 17px;
    height: 17px;
    padding: 0;
    border: 1px solid var(--border-strong);
    border-radius: 50%;
    background: var(--surface-2);
    color: var(--muted);
    font-size: 10.5px;
    font-weight: 800;
    line-height: 1;
    cursor: help;
    transition: color 0.15s ease, border-color 0.15s ease, background 0.15s ease;
  }

  .info-trigger:hover,
  .info-trigger[aria-expanded='true'] {
    color: var(--accent);
    border-color: var(--accent);
    background: var(--accent-soft);
  }

  .info-bubble {
    position: fixed;
    z-index: 200;
    width: min(320px, calc(100vw - 20px));
    max-height: min(70vh, 360px);
    overflow-y: auto;
    padding: 12px 13px;
    border: 1px solid var(--border-strong);
    border-radius: 12px;
    background: var(--surface);
    box-shadow: 0 16px 44px rgba(8, 18, 38, 0.22), var(--shadow-sm);
    color: var(--text-soft);
    text-align: left;
    font-size: 11.5px;
    font-weight: 450;
    line-height: 1.55;
  }

  .info-bubble-title {
    margin: 0 0 5px;
    color: var(--text);
    font-size: 12px;
    font-weight: 750;
    line-height: 1.3;
  }

  .info-bubble-text {
    margin: 0 0 6px;
  }

  .info-bubble-text:last-child {
    margin-bottom: 0;
  }
</style>
