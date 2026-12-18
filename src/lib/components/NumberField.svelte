<script lang="ts">
  import type { FullAutoFill } from 'svelte/elements';

  interface Props {
    label: string;
    value?: string;
    unit?: string;
    placeholder?: string;
    error?: string;
    hint?: string;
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
    inputmode = 'decimal',
    autocomplete = 'off',
  }: Props = $props();
</script>

<label class="field" class:has-error={!!error}>
  <span class="field-label">{label}</span>
  <span class="input-wrap">
    <input
      type="text"
      {placeholder}
      {inputmode}
      {autocomplete}
      bind:value
      spellcheck="false"
      autocapitalize="off"
      class:invalid={!!error}
      aria-invalid={!!error}
    />
    {#if unit}<span class="unit">{unit}</span>{/if}
  </span>
  {#if error}
    <span class="field-error">{error}</span>
  {:else if hint}
    <span class="field-hint">{hint}</span>
  {/if}
</label>
