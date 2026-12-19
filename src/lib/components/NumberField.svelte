<script module lang="ts">
  let nextId = 0;
</script>

<script lang="ts">
  import type { FullAutoFill } from 'svelte/elements';
  import InfoTip from './InfoTip.svelte';
  import type { HelpContent } from '../helpContent';

  interface Props {
    label: string;
    value?: string;
    unit?: string;
    placeholder?: string;
    error?: string;
    hint?: string;
    info?: HelpContent | null;
    inputmode?: 'decimal' | 'text' | 'numeric';
    autocomplete?: FullAutoFill;
  }

  let {
    label,
    value = $bindable(''),
    unit = '',
    placeholder = '',
    error = '',
    hint = '',
    info = null,
    inputmode = 'decimal',
    autocomplete = 'off',
  }: Props = $props();

  const id = `number-field-${++nextId}`;
  const noteId = `${id}-note`;
</script>

<div class="field" class:has-error={!!error}>
  <div class="field-label-row">
    <label class="field-label" for={id}>{label}</label>
    {#if info}
      <InfoTip title={info.title} paragraphs={info.paragraphs} />
    {/if}
  </div>
  <span class="input-wrap">
    <input
      {id}
      type="text"
      {placeholder}
      {inputmode}
      {autocomplete}
      bind:value
      spellcheck="false"
      autocapitalize="off"
      class:invalid={!!error}
      aria-invalid={!!error}
      aria-describedby={error || hint ? noteId : undefined}
    />
    {#if unit}<span class="unit">{unit}</span>{/if}
  </span>
  {#if error}
    <span id={noteId} class="field-error">{error}</span>
  {:else if hint}
    <span id={noteId} class="field-hint">{hint}</span>
  {/if}
</div>
