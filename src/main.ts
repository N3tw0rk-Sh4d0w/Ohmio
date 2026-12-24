import { mount } from 'svelte';
import App from './App.svelte';
import { initI18n } from './lib/i18n.svelte';
import './app.css';

async function boot(): Promise<void> {
  await initI18n();
  const target = document.getElementById('app');
  if (!target) throw new Error('Élément #app introuvable');
  mount(App, { target });
}

void boot();
