import { track } from './track';

const calm = matchMedia('(prefers-reduced-motion: reduce)');

// Parts below the first screen wait, then arrive when they are reached.
const reveals = [...document.querySelectorAll<HTMLElement>('[data-reveal]')];
if (!calm.matches) {
  const seen = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        seen.unobserve(entry.target);
        entry.target.classList.replace('waiting', 'play');
      }),
    { rootMargin: '0px 0px -12% 0px' },
  );
  reveals.forEach((el) => {
    if (el.getBoundingClientRect().bottom < 0) return; // already scrolled past
    el.classList.add('waiting');
    seen.observe(el);
  });
}

// The fog and the city only move while they are on screen.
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
