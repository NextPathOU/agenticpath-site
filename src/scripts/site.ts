import { track } from './track';

// Motion follows the customer portal: a part arrives once, then stays still,
// and a click plays only the part that changed.
const calm = matchMedia('(prefers-reduced-motion: reduce)');

const ARRIVE = '.cards > li, .fit > li, .programs > li, .founders > li, .ap-route > li, .tab-buttons > button, .ap-insights > li';
const GROW = '.squares i, .ap-bars > div, .ap-rows > div, .ap-funnel > div';

function play(root: HTMLElement) {
  root.classList.remove('waiting', 'play');
  if (calm.matches) return;
  root.querySelectorAll<HTMLElement>(`${ARRIVE},${GROW}`).forEach((el) => {
    const place = [...el.parentElement!.children].indexOf(el);
    el.style.setProperty('--i', String(place));
    if (el.matches(ARRIVE)) el.classList.add('mo');
  });
  void root.offsetWidth; // restart the animations
  root.classList.add('play');
  root.querySelectorAll<HTMLElement>('.ap-fig .n, .ap-tile .v, .ap-funnel b').forEach(countUp);
}

function countUp(el: HTMLElement) {
  if (el.dataset.counting || !el.offsetParent) return;
  const text = el.firstChild as Text;
  const full = text.data;
  const parts = full.match(/^(\D*)([\d,]+)(.*)$/s);
  if (!parts) return;
  const [, before, digits, after] = parts;
  const end = Number(digits.replace(/,/g, ''));
  const start = performance.now();
  el.dataset.counting = '1';
  const step = (now: number) => {
    const p = Math.min(Math.max(now - start, 0) / 900, 1);
    text.data = p < 1 ? before + Math.round(end * (1 - (1 - p) ** 3)).toLocaleString('en-US') + after : full;
    if (p < 1) requestAnimationFrame(step);
    else delete el.dataset.counting;
  };
  step(start);
}

// Tabs: one panel at a time.
document.querySelectorAll<HTMLElement>('.tabs').forEach((tabs) => {
  const buttons = [...tabs.querySelectorAll<HTMLButtonElement>('[data-pick]')];
  const views = [...tabs.querySelectorAll<HTMLElement>('[data-view]')];
  let current = 0;
  tabs.classList.add('ready');
  views.forEach((view, i) => (view.hidden = i !== 0));
  buttons.forEach((button, next) =>
    button.addEventListener('click', () => {
      if (next === current) return;
      const view = views[next];
      views[current].hidden = true;
      view.hidden = false;
      view.classList.add('swap');
      buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === next)));
      current = next;
      track('demo_view', { view: button.querySelector('b')!.textContent! });
      play(view);
    }),
  );
});

// Parts below the first screen wait, then arrive when they are reached.
const reveals = [...document.querySelectorAll<HTMLElement>('[data-reveal]')];
if (!calm.matches) {
  const seen = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        seen.unobserve(entry.target);
        play(entry.target as HTMLElement);
      }),
    { rootMargin: '0px 0px -12% 0px' },
  );
  reveals.forEach((el) => {
    if (el.getBoundingClientRect().bottom < 0) return; // already scrolled past
    el.classList.add('waiting');
    seen.observe(el);
  });
}

// The fog, the city and the expert loop only move while they are on screen.
const moves = new IntersectionObserver((entries) =>
  entries.forEach((entry) => entry.target.classList.toggle('moving', entry.isIntersecting)),
);
document.querySelectorAll('[data-moves]').forEach((el) => moves.observe(el));

// The call to action in the bar lights up when no other one is on screen.
const barCta = document.querySelector('.bar-cta')!;
const onScreen = new Set<Element>();
const actions = new IntersectionObserver((entries) => {
  entries.forEach((entry) => (entry.isIntersecting ? onScreen.add(entry.target) : onScreen.delete(entry.target)));
  barCta.classList.toggle('primary', onScreen.size === 0);
});
['cover-actions', 'contact'].forEach((id) => {
  const el = document.getElementById(id);
  if (el) actions.observe(el);
});

// Phone menu
const bar = document.getElementById('site-bar')!;
const menu = document.getElementById('menu')!;
const setMenu = (open: boolean) => {
  bar.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
};
menu.addEventListener('click', () => setMenu(!bar.classList.contains('open')));
document.getElementById('site-nav')!.addEventListener('click', () => setMenu(false));
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || !bar.classList.contains('open')) return;
  setMenu(false);
  menu.focus();
});

// The note is sent without leaving the page. If that fails, the words stay in the form.
const note = document.getElementById('note') as HTMLFormElement | null;
const noteError = document.getElementById('note-error')!;
const noteSent = document.getElementById('note-sent')!;
note?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const button = note.querySelector('button')!;
  button.disabled = true;
  button.textContent = 'Sending';
  noteError.hidden = true;
  // A preview sends to its own copy of the endpoint.
  const endpoint = location.hostname.endsWith('.pages.dev') ? '/api/note' : note.action;
  const sent = await fetch(endpoint, { method: 'POST', body: new FormData(note) }).then((r) => r.ok, () => false);
  button.disabled = false;
  button.textContent = 'Send note';
  noteError.hidden = sent;
  track(sent ? 'generate_lead' : 'note_error');
  if (!sent) return;
  note.reset();
  note.hidden = true;
  noteSent.hidden = false;
  noteSent.focus();
});
