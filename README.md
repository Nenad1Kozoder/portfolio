# Nenad Kozoder – Portfolio

Source code for an **earlier version** of my personal portfolio site. The current site at **[nenad-kozoder.rs](https://nenad-kozoder.rs)** has since moved to a Next.js + Payload CMS setup.

This version is an interactive single-page portfolio with a 3D device scene, animated sections and a services page. It is built as a fully static Next.js export and deployed automatically through GitHub Actions.

## Highlights

- **3D scene with Three.js / React Three Fiber**: Draco-compressed GLB models of a desktop and a phone, loaded with `DRACOLoader` to keep the payload small
- **Motion and interaction**: Framer Motion section animations, a typewriter headline and a custom cursor
- **State management**: Redux Toolkit for shared UI state
- **Static export**: `output: "export"` with unoptimized images, so the site can be hosted anywhere as plain files
- **SEO**: `next-sitemap` generates `sitemap.xml` and `robots.txt` after each build
- **Security headers**: Content-Security-Policy, `X-Frame-Options`, `X-Content-Type-Options` and `Referrer-Policy`
- **Booking**: an embedded Calendly widget on the contact section

## Tech stack

Next.js 15 (App Router) · React 19 · TypeScript · Three.js · React Three Fiber / Drei · Framer Motion · Redux Toolkit · SCSS Modules

## Project structure

```
src/
├── app/
│   ├── page.tsx           # Home
│   ├── services/          # Services page
│   └── layout.tsx
├── components/            # Sections and UI (ThreeScene, projects, expertise, contact…)
└── data/                  # Projects and 3D device config
store/                     # Redux Toolkit store and slices
```

## Deployment

While this version was live, every push to `main` ran the **Build & Deploy** workflow (`.github/workflows/nextjs.yml`):

1. `npm ci` and `npm run build` (static export to `out/`)
2. The output is pushed to [`portfolio-build`](https://github.com/Nenad1Kozoder/portfolio-build)
3. cPanel pulls that repository and copies the files to the web root (`.cpanel.yml`)

## Running locally

```bash
git clone https://github.com/Nenad1Kozoder/portfolio.git
cd portfolio
npm install
npm run dev
```

Then open http://localhost:3000.

## Author

**Nenad Kozoder** – Frontend Developer, 10+ years building web platforms (Sunrise design system, German Hockey Federation, Hotmix Radio).
