# AgenticPath site feedback cycle 1

Opened 2026-12-24 at Amir's request. Stage 01_collect. Nothing is fixed, debated or reworded until Amir says the batch is complete.

Flow source is PreciseAsteroid/AppFactoryICM at flows/feedback-cycle/CONTEXT.md, read live on 2026-12-24. It runs 00_prompt, 01_collect, 02_ticket, 03_fix, 04_verify and 05_close.

Site is https://agenticpath.net, checked live on 2026-12-24. Repo is NextPathOU/agenticpath-site, Astro, last commit 13c3efd on 2026-11-29 removing footer lines. No open issues and no open pull requests on 2026-12-24. The repo has no docs folder yet, so this local file is the collect record until the batch is complete. The repo copy belongs at docs/product/feedback/cycle-1.md and should land with the fix work rather than as an empty commit on main, since a push to main deploys.

## Sections to review

- Header and navigation, including the hamburger on phone
- Hero. Zero to one marketing, with the lede Skip expensive setup. Agentic Marketing. Move the needle. In 2 months.
- Audit sample panel and Audit section, month one
- Strategy sample panel and Strategy section, month two
- Execution section
- Mission control panel, still labelled DEMO DATA with $1.61M pipeline, 07 open deals, 60 percent win rate and 74 percent budget pacing, checked live on 2026-12-24
- Who is it for
- The problem, foundations, measurement, demand and the handoff
- The engagement. Two months. Then you decide.
- Contact section and the Google form route
- Where we are, and the footer

## Already on record, only join the batch if Amir says so

- Whether to strip the fictional DEMO DATA figures from the mission control panel
- Contact form email notifications and a Sheet, plus the mobile patch
- ICP in one line, which would change the offer wording

## Item format

Each item names the section or screen, the viewport, what is wrong, and what it should be. Screenshots welcome. Items are recorded verbatim.

## Items

None yet.

## Adaptations for a static site, proposed

- The site repo has no test suite or coverage gate. Its only script besides dev and preview is astro build. The fix gate is therefore a clean build plus rendered desktop and phone checks per item, and a live check after deploy.
- The site repo has no docs/product/SPEC.md. Content comes from product/website-source.md in AgenticPathICM and the design system from identity/design-system.md there, per the site README. Content or design changes should update the source there in the same round of work, or the site and its source will drift.
- Ticketing still happens in NextPathOU/agenticpath-site before any fix, one issue per item unless items share one screen and one cause. Parked items stay open as issues.

## Batch received 2026-12-24

Amir sent the OptimizeBear scan of agenticpath.net from 24 Dec 2026, 13:46, 9 issues to fix, and asked to process it and tell him when everything is fixed and deployed. That closes collect for this batch and authorises ticketing, fixing and deploying. Items below are the scanner wording, recorded verbatim in substance from the PDF Amir uploaded.

1. Big, main heading, first screen. The headline never says what you sell or for whom. Now "Skip expensive setup. Agentic Marketing. Move the needle. In 2 months." How to fix, headline "Marketing audit and go-to-market plan for B2B companies with long sales cycles." Line under it "In two months we find what is broken in your funnel, site, ads and CRM, then build your 90-day plan. Execution is optional." Why it matters, visitors see 0 1 marketing and a string of buzzwords, so they cannot tell it is a two-month audit and plan for B2B companies.
2. Medium, text colours. Some text is hard to read against its background. On a laptop screen, 10 places on the page. The faintest measures 3.9:1, it needs 4.5:1. Make the text stand out more from its background until the contrast is at least 4.5:1, 3:1 for large headings.
3. Medium, whole page. Headings skip levels. On a phone, Google's test found this, Audit. Keep headings in order h1, then h2, then h3 without skipping a level. Change the tag, not the look.
4. Medium, phone. Your page is slow to respond to taps. The page freezes for a moment while loading, so taps and clicks lag. Load only the code this page needs first, and start anything extra after the page is ready.
5. Small, page code. Your page has no canonical URL. Add a canonical tag naming its real address.
6. Small, link previews. Links to your page share without a proper preview. Add og:title, og:description, og:image 1200 x 630 px to the page head.
7. Small, page code. Your page has no structured data. Add name, what you do and web address as structured data.
8. Small, whole page. Your first screen has no single main button. Several buttons look equally important. Keep one filled main button, make the others outlined, and shorten any label that breaks onto two lines.
9. Small, llms.txt. Optional, no llms.txt for AI tools. Add a short text file at /llms.txt, what you do in one line, then links to your main pages. Google ignores it.

## Verification against live site and repo, 2026-12-24

- Item 1 confirmed. The h1 is the 0 0 marketing tagline and the lede does not name the audit, the plan, B2B or long sales cycles. Fix keeps the tagline as the brand line inside the h1 and adds the scanner headline as the offer line in the same h1, with the scanner line under it as the lede. Title and description update to match.
- Item 2 confirmed and located. Dark theme --faint #5f7089 on --bg #000a19 measures 3.94:1, matching the scanner. Light theme --faint #8a8578 on #faffeb measures 3.60:1. Three panel notes hardcode #9aa38d, which is 2.63:1 on the light theme white panel. Fix raises both faint tokens past 4.5:1 and moves the panel notes to var(--panel-muted). The footer word is decorative and aria-hidden, so it stays.
- Item 3 confirmed. h1 is followed by h3 Audit, Strategy, Execution and Mission control, section labels are divs, and problem steps are h4. Fix makes panel titles and section labels h2 and problem steps h3, same classes, same look.
- Item 4 confirmed in code. The journey diagram runs a requestAnimationFrame loop calling getBoundingClientRect every frame forever, even offscreen. Scroll spy measures sections on every scroll event. Terminal typing and the digit flip run regardless of visibility. Fix pauses animation work when offscreen or the tab is hidden, throttles scroll spy through requestAnimationFrame with cached offsets, starts animation setup after the page is ready, and preconnects the DSEG stylesheet host. The contact form iframe is already loading lazy.
- Item 5 confirmed. No canonical tag in BaseLayout. Also found robots.txt pointing its sitemap at nextpathou.github.io instead of agenticpath.net. Fix adds the canonical and corrects robots.txt.
- Item 6 confirmed. No Open Graph or Twitter tags. Fix adds them. The og:image uses the existing deployed wordmark.png because this Muse's GitHub write route is text only and cannot push a new 1200 x 630 PNG without corrupting it. A purpose-made 1200 x 630 PNG still needs a binary route.
- Item 7 confirmed. No JSON-LD. Fix adds Organization, WebSite and Service structured data with only facts already on the page. No price, ratings or address, none are public on the site.
- Item 8 confirmed. Hero Get in touch is filled ink, The engagement is filled panel, and every panel button is filled ink. Fix makes Get in touch the one filled lime main button and the rest outlined.
- Item 9 confirmed. No llms.txt. Fix adds one with the one-line offer and links to the page sections and sitemap.

## Tickets and fix

Ticketed in NextPathOU/agenticpath-site before fix work, one issue per item, issues #1 to #9 in scanner order. Amir asked on 2026-12-24 for everything to be fixed and deployed, so the batch went straight from collect to ticket, fix and deploy in one round, with his per-item sign-off after the live check.

Fix round covers all 9 items in one pull request, since they are small polish and metadata items from one batch. The gate is a clean Astro build plus rendered desktop and phone checks, then a live check on agenticpath.net after deploy.
