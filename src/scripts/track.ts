// Google Analytics, only after the visitor accepts. Before that, or after "Decline", nothing is loaded or watched.
// Previews show the banner but never send anything: open the console to see the events.
import { measurementId } from '../config';

declare global {
  interface Window {
    dataLayer: unknown[];
  }
}

const live = location.hostname === 'agenticpath.net';
const banner = document.getElementById('consent')!;
const root = document.documentElement;
let on = false;

// Browsers can refuse storage. Then the choice lasts for this page only.
const saved = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const save = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {}
};

function gtag(..._args: unknown[]) {
  window.dataLayer = window.dataLayer || [];
  // Google's tag reads the arguments object itself, not an array.
  window.dataLayer.push(arguments); // eslint-disable-line prefer-rest-params
  if (!live) console.info('[track]', ..._args);
}

// Google's tag starts itself from the settings in GA4 and ignores details given here to 'config' or 'set', so they
// travel with each of our events. Its own page_view has no label: count visits with our `visit` event instead.
const always = () => ({
  visitor_type: root.dataset.visitor ?? 'person',
  // Open the site once with ?team to mark your own visits in this browser.
  ...(saved('team') && { traffic_type: 'internal' }),
});

export function track(name: string, details: Record<string, string> = {}) {
  if (on) gtag('event', name, { ...always(), ...details });
}

function start() {
  if (on) return;
  on = true;
  gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
  gtag('js', new Date());
  gtag('config', measurementId);
  track('visit');
  if (live) {
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
    document.head.append(tag);
  }
  watchSections();
  watchActions();
  if (!root.dataset.visitor) watchForAgents();
}

/** A section counts once its title has been on screen for a second. */
function watchSections() {
  const timers = new Map<Element, number>();
  const seen = new IntersectionObserver((entries) =>
    entries.forEach(({ target, isIntersecting }) => {
      clearTimeout(timers.get(target));
      if (!isIntersecting) return;
      timers.set(
        target,
        window.setTimeout(() => {
          seen.unobserve(target);
          track('section_view', { section: target.closest('section')!.id });
        }, 1000),
      );
    }),
  );
  document.querySelectorAll('main section[id] h2:first-of-type').forEach((title) => seen.observe(title));
}

function watchActions() {
  document.addEventListener('click', (e) => {
    const link = (e.target as Element).closest('a');
    if (!link) return;
    if (link.matches('.ap-btn[href$="#contact"], .ap-btn[href$="#demo"]')) {
      track('cta_click', { place: link.closest('header') ? 'top bar' : 'first screen', button: link.textContent!.trim() });
    } else if (link.closest('#note-error')) track('backup_form_click');
  });
  document.getElementById('note')?.addEventListener('input', () => track('note_start'), { once: true });
}

/**
 * Agents in someone's own browser do not say who they are. This is a guess from how the page is used, so the label is
 * "suspected". Keyboard and touch are never held against anyone.
 */
function watchForAgents() {
  const hints = new Set<string>();
  let moves = 0;
  let last: { x: number; y: number } | undefined;
  let typed = false;
  const suspect = () => {
    if (root.dataset.visitor) return;
    root.dataset.visitor = 'agent_suspected';
    track('agent_suspected');
  };
  const hint = (what: string) => {
    if (hints.add(what).size > 1) suspect();
  };
  if (navigator.webdriver) suspect();
  document.addEventListener('pointermove', () => moves++, { passive: true });
  document.addEventListener('pointerdown', (e) => {
    if (!e.isTrusted || e.pointerType !== 'mouse') return;
    if (moves < 2) {
      // A hand cannot cross the screen without a trail. The first click may just be a mouse at rest.
      if (last && Math.hypot(e.clientX - last.x, e.clientY - last.y) > 200) suspect();
      else hint('click without a trail');
    }
    moves = 0;
    last = { x: e.clientX, y: e.clientY };
  });
  document.addEventListener('keydown', () => (typed = true));
  document.addEventListener('paste', () => (typed = true));
  document.getElementById('note-message')?.addEventListener('input', (e) => {
    const text = (e.target as HTMLTextAreaElement).value;
    if (!typed && text.length > 20 && matchMedia('(pointer: fine)').matches) hint('text without typing');
  });
}

/** Google's cookies go too, so a changed mind leaves nothing behind. */
function forget() {
  document.cookie.split('; ').forEach((cookie) => {
    const name = cookie.split('=')[0];
    if (!name.startsWith('_ga')) return;
    for (const domain of ['', `; domain=${location.hostname}`, `; domain=.${location.hostname}`]) document.cookie = `${name}=; max-age=0; path=/${domain}`;
  });
}

if (new URLSearchParams(location.search).has('team')) save('team', '1');

if (measurementId || !live) {
  const choice = saved('analytics');
  if (choice === 'yes') start();
  else if (choice !== 'no') banner.hidden = false;

  document.querySelectorAll<HTMLButtonElement>('[data-consent]').forEach((button) =>
    button.addEventListener('click', () => {
      const yes = button.dataset.consent === 'yes';
      save('analytics', yes ? 'yes' : 'no');
      banner.hidden = true;
      if (yes) start();
      else if (on) {
        forget();
        location.reload(); // the only sure way to stop Google's script
      }
    }),
  );
  const change = document.getElementById('consent-change')!;
  change.hidden = false;
  change.addEventListener('click', () => {
    banner.hidden = false;
    banner.focus();
  });
}
