// Gives every visit a label (person, agent or crawler), counts it, and tells the page about it.
// It keeps no IP address and stores nothing on the visitor's device.
// Which paths come through here is set in public/_routes.json.
// Names are taken at their word: anyone can send one, which is good enough for counting.

type Kind = 'person' | 'agent' | 'crawler';
export interface Visitor {
  kind: Kind;
  name: string;
  purpose: string;
}

// [part of the user agent, purpose]. Sources: Cloudflare's AI Crawl Control bot reference and the operators' own pages.
const CRAWLERS: [string, string][] = [
  ['GPTBot', 'training'],
  ['ClaudeBot', 'training'],
  ['CCBot', 'training'],
  ['Bytespider', 'training'],
  ['Amazonbot', 'training'],
  ['meta-externalagent', 'training'],
  ['Google-CloudVertexBot', 'training'],
  ['FacebookBot', 'training'],
  ['OAI-SearchBot', 'search'],
  ['Claude-SearchBot', 'search'],
  ['PerplexityBot', 'search'],
  ['Googlebot', 'search'],
  ['bingbot', 'search'],
  ['Applebot', 'search'],
  ['DuckDuckBot', 'search'],
  ['ChatGPT-User', 'answer'],
  ['Claude-User', 'answer'],
  ['Perplexity-User', 'answer'],
  ['meta-externalfetcher', 'answer'],
  ['DuckAssistBot', 'answer'],
  ['MistralAI-User', 'answer'],
  ['LinkedInBot', 'link preview'],
  ['facebookexternalhit', 'link preview'],
  ['Twitterbot', 'link preview'],
  ['Slackbot', 'link preview'],
  ['WhatsApp/', 'link preview'],
];
// Cubot is a phone brand.
const OTHER = /(?<!cu)bot\b|crawl|spider|google-|googleother|headless|curl|wget|python|httpclient|go-http|node-fetch|axios|okhttp/i;

export function identify(headers: Headers, verifiedCategory = ''): Visitor {
  const agent = headers.get('User-Agent') ?? '';

  // Browsers run by an agent sign their requests (Web Bot Auth) or add their name.
  const signer = headers.get('Signature-Agent')?.match(/https:\/\/([a-z0-9.-]+)/i)?.[1].toLowerCase();
  if (signer) return { kind: 'agent', name: signer, purpose: 'browsing for a person' };
  if (agent.includes('Claude-Agent')) return { kind: 'agent', name: 'Claude-Agent', purpose: 'browsing for a person' };

  const known = CRAWLERS.find(([part]) => agent.toLowerCase().includes(part.toLowerCase()));
  if (known) return { kind: 'crawler', name: known[0].replace('/', ''), purpose: known[1] };
  if (!agent || OTHER.test(agent) || verifiedCategory) return { kind: 'crawler', name: 'other', purpose: verifiedCategory || 'other' };
  return { kind: 'person', name: '', purpose: '' };
}

/** Where the visit came from: our own campaign tag, or else the site that linked here. */
function source(request: Request, url: URL): string {
  const tag = url.searchParams.get('utm_source');
  if (tag) return tag.slice(0, 60).toLowerCase();
  try {
    const host = new URL(request.headers.get('Referer') ?? '').hostname;
    return host === url.hostname ? '' : host;
  } catch {
    return '';
  }
}

interface Context {
  request: Request & { cf?: { country?: string; verifiedBotCategory?: string } };
  env: { VISITS?: { writeDataPoint(point: { indexes: string[]; blobs: string[]; doubles: number[] }): void } };
  next(): Promise<Response>;
}
declare const HTMLRewriter: new () => {
  on(selector: string, handler: { element(el: { setAttribute(name: string, value: string): void }): void }): { transform(r: Response): Response };
};

export async function onRequest({ request, env, next }: Context): Promise<Response> {
  const response = await next();
  if (request.method !== 'GET' && request.method !== 'POST') return response;
  try {
    const url = new URL(request.url);
    const visitor = identify(request.headers, request.cf?.verifiedBotCategory);
    // The order of these columns is listed in the README. Only add to the end.
    env.VISITS?.writeDataPoint({
      indexes: [visitor.kind],
      blobs: [visitor.kind, visitor.name, visitor.purpose, request.method, url.pathname, String(response.status), request.cf?.country ?? '', source(request, url), url.hostname],
      doubles: [1],
    });
    if (visitor.kind !== 'person' && response.headers.get('Content-Type')?.startsWith('text/html')) {
      return new HTMLRewriter().on('html', { element: (el) => el.setAttribute('data-visitor', visitor.kind) }).transform(response);
    }
  } catch (error) {
    console.error(error); // counting must never break the site
  }
  return response;
}
