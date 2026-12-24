export type Page = 'home' | 'app';

/**
 * Détermine la page à afficher à partir de l'URL.
 * - `/` : page d'accueil (présentation et choix de la langue)
 * - `/app` : calculateur
 * - un lien de partage `#s=...` ouvre directement le calculateur.
 */
export function pageFromLocation(pathname: string, hash = ''): Page {
  const path = pathname.replace(/\/+$/, '') || '/';
  if (path === '/app' || path === '/app.html') return 'app';
  const cleanHash = hash.replace(/^#/, '');
  if (/(?:^|&)s=[^&]+/.test(cleanHash)) return 'app';
  return 'home';
}

export function pathForPage(page: Page): string {
  return page === 'app' ? '/app' : '/';
}
