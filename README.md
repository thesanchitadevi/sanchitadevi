# Sanchita Devi — Portfolio

My personal portfolio site, live at **https://thesanchitadevi.vercel.app**.

## Stack

- [Astro 5](https://astro.build) with MDX, RSS and sitemap
- [Svelte 5](https://svelte.dev) for interactive components
- [Tailwind CSS 4](https://tailwindcss.com)
- pnpm, GitHub Actions CI, deployed on Vercel

## Run locally

```bash
pnpm install
pnpm dev       # http://localhost:4321
pnpm build     # production build in ./dist
```

## Editing content

| What | Where |
| --- | --- |
| Name, intro, location | `src/data/user-personal.json` |
| Title / tagline | `src/data/user-professional.json` |
| Email and socials | `src/data/user-contact.json` |
| Skills | `src/data/skills.json` |
| Site title, description, URL | `src/data/site.json` |
| Work experience | `src/experiences/*.md` |
| Blog posts | `src/posts/*.md(x)` (set `published: true` to show) |
| Link preview image | `public/site-thumbnail.png` (1200×630) |

## Credits

Built on the [backroom](https://kadirlofca.com) template by Kadir Lofca, used under the MIT License (see `LICENSE`).
