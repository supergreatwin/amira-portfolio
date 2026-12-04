# Amira Abdelfadil · Film & Art

A static portfolio with five film pages, a visual-work archive, biography, writing, and contact through Amira’s official social profiles.

## Preview and publish

Open `index.html` directly, or run `python3 -m http.server 8286` in the repository root. GitHub Pages serves the root of `main` with `.nojekyll`. The generated HTML is checked in, so Pages does not need Node.js or a custom workflow. Assets and navigation use relative URLs. Sitemap and social preview URLs use the site address in `content.mjs`.

Cloudflare Pages builds from `main` with the command below and serves `dist/`. The build copies the original media and applies the settings for that Cloudflare host.

```sh
node build.mjs --check && PORTFOLIO_SITE_URL=https://amira-portfolio-ds4.pages.dev/ node pages.mjs
```

## Update content

- The Editorial Desk has a **Writing · Manage articles** panel. Check an article to place it in **Articles**, set its numeric order (lower numbers first), and save to update both languages. Unchecked articles remain in **All Writings** below, with each article shown once in its own box. The owner-supplied **To Create Again.** is the initial article in the top section. The original English publication titles and categories remain English on the Arabic page.
- Article placement uses the existing `cms_sections` registry under `writing_features`, protected by its editor/admin policies. The separate journal **Featured entry** checkbox does not curate these links. The catalog is in `writing-model.mjs`; `writing-build.mjs` generates the static fallback and both article-page language shells. The supplied English article text is stored in `assets/writing/to-create-again.json` and stays English in both shells. If settings cannot load, every article remains available in the static fallback.

- Edit film metadata, synopses, credits, stills, social links, or writing in `content.mjs`. Runtimes use whole seconds and appear only when verified. Label poster crops as poster details.
- Edit `index.html`, `home.css`, and `home.js` for the original homepage layout and film popups. Run `node build.mjs` to update the standalone pages and SEO files. Run `node build.mjs --check` to validate required files and published documentary metadata without rejecting hand-curated markup.
- Keep original images under `assets/`. Place same-aspect-ratio full-size and 480px-wide WebP derivatives in `assets/optimized/` using the original basename, for example `mamina-02.webp` and `mamina-02-480.webp`. JPG remains the fallback and original-size lightbox image.
- English is the published locale. Arabic text uses explicit language and direction attributes. The locale definition holds document direction, navigation, and social metadata locale for future approved translations. Add translated page content and language links only when the complete copy has been reviewed.

The homepage uses the cream, beige, and espresso design with plum accents. Its film popups link to the corresponding standalone film pages.

## Production and mirrors

`https://amiraabdelfadil.com/` is the canonical production URL for search and consent-gated analytics. `https://amiraabdelfadil.pages.dev/` serves the same Cloudflare Pages project with a host-specific noindex header. The two Cloudflare projects keep their existing `PORTFOLIO_SITE_URL` values. The older Pages host redirects public HTML routes to production. GitHub Pages keeps the relative site paths and serves cross-domain canonicals pointing to the corresponding production pages. The Google verification file is copied verbatim.

The production build uses Amira’s GA4 stream after a visitor allows analytics. Visitors can open Analytics settings in the footer to change their choice. The site measures page views, outbound link domains, and email or phone link clicks. Preview builds and mirrors do not load the Google tag.

## Technical release checks

Run the Cloudflare build and all regression checks before publishing:

```sh
node build.mjs --check
PORTFOLIO_SITE_URL=https://amiraabdelfadil.pages.dev/ node pages.mjs
node --test tests/*.test.mjs
```

`technical-seo.mjs` completes public language metadata and links to the existing clean Cloudflare URLs. `responsive-photography.mjs` selects the checked-in WebP display derivatives under `assets/optimized/photography/`; the JPEGs remain unchanged and are still used for enlargement. `cms-route-meta.js` marks empty work identifiers as noindex independently of the external CMS dependency. Valid published work remains crawlable.

After release approval, the existing manual publish workflow deploys `dist/` to the Cloudflare Pages project `amiraabdelfadil`. Its GitHub secret must be configured, or an authorized maintainer can deploy that same folder with Wrangler after signing in. A successful GitHub Pages deployment is a separate mirror deployment and does not prove the custom domain received the release. Verify the custom domain after publishing.
