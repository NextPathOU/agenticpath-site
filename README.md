# agenticpath-site

The AgenticPath website, https://agenticpath.net. Built with [Astro](https://astro.build), as static files.

## Run locally

```bash
npm install
npm run dev      # preview at http://localhost:4321
npm run build    # production build into dist/
```

## Deploy

A push to `main` publishes the site through `.github/workflows/deploy.yml`. Cloudflare Pages builds a preview for every pull request.

## Where things live

| Path | What it holds |
|---|---|
| `functions/api/note.ts` | Receives the "Drop us a note" form. Runs on Cloudflare Pages |
| `functions/_middleware.ts` | Labels every visit as a person, an agent or a crawler, and counts it. `public/_routes.json` lists the paths it covers |
| `src/config.ts` | Where notes are sent, the backup form, and the Google Analytics ID |
| `src/pages/index.astro` | The homepage text and the order of its sections |
| `src/components/` | The backgrounds with fog, the loop, the programs, the demo portal and the contact section |
| `src/layouts/BaseLayout.astro` | Page head, top bar and footer |
| `src/scripts/site.ts` | Motion, tabs, the phone menu and sending a note |
| `src/scripts/track.ts` | The analytics question, and what is sent to Google Analytics after a yes |
| `src/pages/privacy.astro` | What we keep about visitors. Update it when tracking changes |
| `src/styles/site.css` | Layout of this website only |
| `src/design-system/` | Copies from the AgenticPath design system. Never edit them here |
| `public/share-card.png` | The picture shown when someone shares the link. It repeats the headline, so remake it when the headline changes |

## Notes from visitors

The form posts to `functions/api/note.ts`, which files the note with the Google Form "AgenticPath - Get in touch". Answers and notifications stay where they were, and visitors never see that form. To check that it works, open https://agenticpath-site.pages.dev/api/note. It should say `{"ready":true}`. If it says `false`, a question in the Google Form was renamed or the form was closed.

`npm run dev` does not run the function.

## Tracking

The [tracking plan](https://claude.ai/artifact/68DJtpBdQCbtn9qcd9tGdN) says what is measured and why.

- **Google Analytics** loads only on agenticpath.net, and only after a visitor accepts. While `measurementId` in `src/config.ts` is empty, visitors see no question and nothing is measured. Previews show the question and print the events in the browser console instead of sending them.
- **Count visits with the `visit` event,** not `page_view`. Google sends `page_view` itself, without the person or agent label. All our own events carry it as `visitor_type`.
- **The visit count** needs an Analytics Engine binding named `VISITS` on the Cloudflare Pages project (dataset `agenticpath_visits`). Without it the site works and counts nothing. Cloudflare keeps the data for three months.
- **Your own visits** stay out of Google Analytics reports after you open `https://agenticpath.net/?team` once in each browser, if the Internal Traffic filter is active in GA4.

Columns in the visit count: `blob1` label, `blob2` name, `blob3` purpose, `blob4` method, `blob5` path, `blob6` status, `blob7` country, `blob8` source, `blob9` host. A `POST` to `/api/note` is a note.

## Design

The look is [Arcade](https://github.com/NextPathOU/command-center-ICM/tree/main/customers/agenticpath/design-system/alternatives/arcade), in the command-center-ICM repository. `src/design-system/` keeps the same folder layout, so an update is a copy of the changed files.

The demo numbers come from the demo portal in the agenticpath-customer-portals repository, `demos/current/index.html`. Everything about Acme Pumps is invented and must stay marked as demo data.
