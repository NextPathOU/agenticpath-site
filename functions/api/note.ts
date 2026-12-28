// Receives the "Drop a note" form and files it with the existing Google Form,
// so answers keep arriving in the same place. Visitors never see that form.
// GET answers whether the form can be reached and still has the questions below.
const FORM = 'https://docs.google.com/forms/d/e/1FAIpQLSd6_JaUBZmlDsEuRnHvLHHnYs9AA9WSED-D__tYVtDPusqkgg';

// Our field, the question it answers in the Google Form, and its longest answer.
const FIELDS = [
  { name: 'name', question: /name/i, max: 200 },
  { name: 'email', question: /email/i, max: 200 },
  { name: 'company', question: /company/i, max: 200 },
  { name: 'message', question: /marketing/i, max: 5000 },
] as const;

const ALLOWED = /^https:\/\/((www\.)?agenticpath\.net|([a-z0-9-]+\.)?agenticpath-site\.pages\.dev)$/;

let known: string[] | undefined; // entry ids, in the order of FIELDS

/** Reads the form page, because Google names each answer by an id that only appears there. */
async function entryIds(): Promise<string[]> {
  if (known) return known;
  const page = await (await fetch(`${FORM}/viewform`)).text();
  const data = page.match(/FB_PUBLIC_LOAD_DATA_ = ([\s\S]*?);\s*<\/script>/);
  if (!data) throw new Error('The form page has no question data');
  const questions: [number, string, unknown, number, [number][] | null][] = JSON.parse(data[1])[1][1];
  const ids = FIELDS.map(({ name, question }) => {
    const id = questions.find(([, title, , , answers]) => answers && question.test(title))?.[4]?.[0][0];
    if (!id) throw new Error(`The form has no question for ${name}`);
    return `entry.${id}`;
  });
  if (new Set(ids).size !== ids.length) throw new Error('Two fields match the same question');
  return (known = ids);
}

function reply(request: Request, status: number, body: object): Response {
  const origin = request.headers.get('Origin') ?? '';
  const headers = new Headers({ 'Content-Type': 'application/json', 'Cache-Control': 'no-store', Vary: 'Origin' });
  if (ALLOWED.test(origin)) headers.set('Access-Control-Allow-Origin', origin);
  return new Response(JSON.stringify(body), { status, headers });
}

export async function onRequestGet({ request }: { request: Request }): Promise<Response> {
  try {
    await entryIds();
    return reply(request, 200, { ready: true });
  } catch (error) {
    console.error(error);
    return reply(request, 502, { ready: false });
  }
}

export async function onRequestPost({ request }: { request: Request }): Promise<Response> {
  if (!ALLOWED.test(request.headers.get('Origin') ?? '')) return reply(request, 403, { ok: false });

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return reply(request, 400, { ok: false });
  }
  if (form.get('website')) return reply(request, 200, { ok: true }); // hidden field, only bots fill it in

  const answers = FIELDS.map(({ name }) => String(form.get(name) ?? '').trim());
  const valid = answers.every((a, i) => a && a.length <= FIELDS[i].max) && /^\S+@\S+\.\S+$/.test(answers[1]);
  if (!valid) return reply(request, 400, { ok: false });

  try {
    const ids = await entryIds();
    const sent = await fetch(`${FORM}/formResponse`, {
      method: 'POST',
      body: new URLSearchParams(ids.map((id, i) => [id, answers[i]])),
    });
    // A closed form or a sign-in page also answers 200, but from another address.
    if (!sent.ok || !sent.url.endsWith('/formResponse')) throw new Error(`Google answered ${sent.status} from ${new URL(sent.url).pathname}`);
    return reply(request, 200, { ok: true });
  } catch (error) {
    known = undefined; // the questions may have changed
    console.error(error);
    return reply(request, 502, { ok: false });
  }
}
