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
| `src/config.ts` | The TidyCal booking page, the contact form link and the demo link |
| `src/pages/index.astro` | The homepage text and the order of its sections |
| `src/components/` | The engagement, the demo portal, the agents and the contact section |
| `src/layouts/BaseLayout.astro` | Page head, top bar and footer |
| `src/scripts/site.ts` | Motion, tabs, the phone menu and the calendar |
| `src/styles/site.css` | Layout of this website only |
| `src/design-system/` | Copies from the AgenticPath design system. Never edit them here |
| `public/share-card.png` | The picture shown when someone shares the link. It repeats the headline, so remake it when the headline changes |

## Take bookings

Set `bookingPath` in `src/config.ts` to the TidyCal page, such as `agenticpath/intro-call`. The buttons then say "Book a call" and the calendar appears in the contact section. While it is empty, they lead to the contact form.

## Design

The look is [Arcade](https://github.com/NextPathOU/command-center-ICM/tree/main/customers/agenticpath/design-system/alternatives/arcade), in the command-center-ICM repository. `src/design-system/` keeps the same folder layout, so an update is a copy of the changed files.

The demo numbers and the agents' portraits come from the demo portal in the agenticpath-customer-portals repository, `demos/current/index.html`. Everything about Acme Pumps is invented and must stay marked as demo data.
