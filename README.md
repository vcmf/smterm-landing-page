# minmux landing page

Marketing site for [minmux](https://github.com/vcmf/minmux), a minimal terminal for agentic
coding. Built with Next.js (App Router) and exported as a static site.

## Develop

```bash
npm install
npm run dev        # http://localhost:3000
```

## Build

```bash
npm run build      # static site written to out/
```

`next.config.mjs` sets `output: "export"`, so the build is a fully static site in `out/` that
you can host anywhere: GitHub Pages, Vercel, Netlify, Cloudflare Pages, S3, and so on.

Other scripts: `npm run lint`, `npm run format` (Prettier), `npm run format:check`.

`/changelog` is built from the app's
[CHANGELOG.md](https://github.com/vcmf/minmux/blob/main/CHANGELOG.md), fetched from minmux's
`main` at build time; the build fails if it can't be read. To preview a local copy, set
`CHANGELOG_PATH=../minmux/CHANGELOG.md`. A minmux release calls this site's Vercel deploy hook
(the `LANDING_DEPLOY_HOOK` secret in vcmf/minmux), so the page updates with each release.

## Structure

The home page is a slide deck over a small solar system: minmux is the sun and each slide is a
planet one orbit farther out (demo, notifications, agents panel, changes & diffs, fleet & PRs,
phone remote, install). Scrolling, the arrow, Page and space keys, or a click on a planet move the
camera to the next planet, which stays in the middle of the space right of the content. On
phones the system sits top right and the text at the bottom; on short or landscape screens the
slides grow to fit and snapping turns off.

```
app/
  layout.tsx          metadata (title, description, Open Graph)
  page.tsx            renders <SolarLanding />
  changelog/          /changelog, built from minmux's CHANGELOG.md
  globals.css         base styles and the changelog page (with tokens.css)
  _fonts.css          bundled @font-face rules for Geist Mono + JetBrains Mono
components/solar/
  solar-landing.tsx   the deck: slides, keys, typed agent name, demo video, planet clicks
  system.ts           the solar system: plain SVG and one requestAnimationFrame loop, no React
  solar.css           the deck's styles, scoped to .ss
components/minmux/
  data.ts             links, credits and the install lines
  structured-data.tsx schema.org JSON-LD
  changelog.ts        CHANGELOG.md loader and parser
public/
  fonts/              Geist Mono, JetBrains Mono (woff2)
  media/              icon, Open Graph image, the demo loop (mp4, webm, poster), feature screens
```

To change a slide's copy or screenshot, edit `solar-landing.tsx`; its `SLIDES` list sets the
planets' order, names and moons. All copy is real HTML (h1/h2/p) in the static export, so it
stays indexable. Under `prefers-reduced-motion` the camera jumps instead of gliding, nothing
orbits, and the demo video doesn't autoplay (it gets controls instead).

## Notes

`app/_fonts.css` and `public/fonts/*` were extracted from the original design bundle and are not
meant to be hand-edited. Everything else is normal, editable source.
