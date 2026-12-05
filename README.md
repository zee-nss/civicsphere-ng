# Civicsphere Ng

Build a React + Vite + Tailwind progressive web app called "CivicSphere NG", a nonpartisan voter information and civic reporting tool for Nigeria. Mobile first, large touch targets (minimum 48px), high contrast, readable at large text sizes, works with a screen reader (proper headings, labels, aria attributes, visible focus), and respects "prefers-reduced-motion". Colour palette: deep green (#0B6B3A) and white with an amber accent; also provide a high-contrast and large-text toggle in settings.

Create: (1) an app shell with a bottom navigation bar with 5 tabs: Ask, My unit, Report, Rumours, Reviewer; (2) a language picker on first launch and in the header with 5 big buttons: English, Pidgin (pcm), Hausa (ha), Yoruba (yo), Igbo (ig), saved in memory state and localStorage; all labels go through a small i18n dictionary file so other languages can be filled in later (fill English now, use the English text as fallback); (3) an API client module that reads `import.meta.env.VITE_API_BASE_URL`, exposes typed functions for every endpoint in the attached contract, and shows a friendly error banner on network failure; (4) a persistent footer notice: "Prototype for the #AI4Elections Hackathon. Uses simulated data. Not an official INEC service."; (5) a service worker and web manifest so the app installs and its shell loads offline. Do not build the screens yet beyond placeholders.

I have attached the api file, and also the site logo, make sure the logo is consistent in clean background

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://civicsphere-ng.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/aefe1188-6a64-44d8-a5d8-789e9a201031).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
