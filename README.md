# Stephen's personal site

The personal site and blog for Stephen (GitHub [scraymondjr](https://github.com/scraymondjr)), at **https://scrjr.com** (apex and www). Built with Astro.

## Stack

- Astro (static), Markdown/MDX content collections
- RSS (`/rss.xml`) and sitemap
- Dark/light theme, SEO and Open Graph tags

Site URL and name live in one file: [`src/site.config.ts`](src/site.config.ts). The domain is `scrjr.com`.

## Local development

Needs Node 20 or newer (22 is used in CI).

```sh
npm install
npm run dev
```

Production build and local preview:

```sh
npm run build
npm run preview
```

The preview server is `http://127.0.0.1:4321`.

## Drafts

Posts with `draft: true` in their frontmatter are hidden unless `siteConfig.showDrafts` is `true` in `src/site.config.ts`. `showDrafts` is `false`, so draft posts are not built, listed, or included in RSS and the sitemap. To preview drafts locally, set it to `true` temporarily. To publish a post, set its `draft: false`.

## Deploy: GitHub Pages via GitHub Actions

Repo: `scraymondjr/scraymondjr.github.io`.

[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) builds the site with the official Astro action (`withastro/action`) and deploys `dist` to GitHub Pages. It runs on every push to `main` and can be run by hand (workflow_dispatch).

One-time repo setting (Settings → Pages → Build and deployment → Source): **GitHub Actions**. Until that is set, the workflow's deploy step cannot publish.

## Custom domain

`public/CNAME` contains `scrjr.com`, and the build also writes `dist/CNAME`. GitHub Pages reads that file from the deployed artifact and sets the custom domain to `scrjr.com`.

DNS for scrjr.com is hosted at Cloudflare (the registrar is Namecheap). Records for GitHub Pages:

| Type | Name | Value |
|---|---|---|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| AAAA (optional) | @ | 2606:50c0:8000::153 |
| AAAA (optional) | @ | 2606:50c0:8001::153 |
| AAAA (optional) | @ | 2606:50c0:8002::153 |
| AAAA (optional) | @ | 2606:50c0:8003::153 |
| CNAME | www | scraymondjr.github.io |

After DNS resolves to GitHub Pages, check the custom domain in Settings → Pages and enable **Enforce HTTPS**.

No email address is published on this site. The only public profile link is GitHub.
