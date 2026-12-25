export interface InstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

interface NavigatorWithStandalone extends Navigator {
  standalone?: boolean;
}

export type InstallPlatform = 'ios' | 'android' | 'desktop';

function isStandaloneDisplay(): boolean {
  if (typeof window === 'undefined') return false;
  const navigatorWithStandalone = navigator as NavigatorWithStandalone;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    navigatorWithStandalone.standalone === true
  );
}

/**
 * État d'installation partagé. L'écoute de `beforeinstallprompt` est posée dès le
 * chargement du module (avant le montage de l'application) pour ne pas manquer
 * l'événement, qui peut être émis pendant le chargement initial.
 */
export const installState = $state<{
  prompt: InstallPromptEvent | null;
  standalone: boolean;
}>({
  prompt: null,
  standalone: isStandaloneDisplay(),
});

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    installState.prompt = event as InstallPromptEvent;
  });
  window.addEventListener('appinstalled', () => {
    installState.prompt = null;
    installState.standalone = true;
  });
}

export function installPlatformFrom(userAgent: string, maxTouchPoints = 0): InstallPlatform {
  const touchMac = /Macintosh/.test(userAgent) && maxTouchPoints > 1;
  if (/iPad|iPhone|iPod/.test(userAgent) || touchMac) return 'ios';
  if (/Android/i.test(userAgent)) return 'android';
  return 'desktop';
}

export function detectInstallPlatform(): InstallPlatform {
  if (typeof navigator === 'undefined') return 'desktop';
  return installPlatformFrom(navigator.userAgent, navigator.maxTouchPoints ?? 0);
}

/** Déclenche l'invitation native si elle est disponible. */
export async function triggerInstall(): Promise<boolean> {
  const prompt = installState.prompt;
  if (!prompt) return false;
  installState.prompt = null;
  try {
    await prompt.prompt();
    const choice = await prompt.userChoice;
    return choice.outcome === 'accepted';
  } catch {
    return false;
  }
}
