import type { Turnstile } from './turnstile-types';

const SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

/** The Turnstile script, loaded once. A blocked script is a failure. */
export async function loadTurnstile(): Promise<Turnstile> {
  if (window.turnstile === undefined) await addScript();
  if (window.turnstile === undefined) throw new Error('The check did not start');

  return window.turnstile;
}

function addScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SCRIPT_URL;
    script.async = true;
    script.addEventListener('load', () => resolve());
    script.addEventListener('error', () => {
      script.remove();
      reject(new Error('The check did not load'));
    });
    document.head.append(script);
  });
}
