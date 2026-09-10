# Balitaire

A standalone React + Vite solitaire app. Local development does not require Figma Make. Supabase continues to provide account login, daily challenges, saved results, and online leaderboards.

## Run locally

Install a current Node.js LTS release, then run:

```sh
npm install
npm run dev
```

Open the local URL printed by Vite (normally http://localhost:3000).

## Production build

```sh
npm run build
```

The generated site is written to `build/`.

## Backend

The app retains its existing Supabase project configuration in `src/utils/supabase/info.tsx`. The backend source lives in `src/supabase/functions/server/`; it runs as a Supabase Edge Function, not in the local Vite server. Its existing `make-server-e406d9b9` endpoint name is retained to preserve compatibility with the deployed backend.

Google sign-in requires the local app URL to be allowed in the Supabase authentication redirect settings.

## Design assets

Card artwork is bundled locally in `src/assets/` and `src/imports/`. All frontend packages use standard npm imports, with no Figma asset resolver or JSR npm registry needed.

## Card design preview

With the development server running, open http://localhost:3000/card-preview to review all 52 pixel-art cards, the card back, and stacked-card readability without logging in. This preview is only available in development. The shared artwork is defined in `src/components/PixelCardArt.tsx` and is used by the game and drag previews.

## Interface preview

Open http://localhost:3000/ui-preview during development to review the game, login, settings, records, and victory screens. Records on this page are sample data; gameplay results are not submitted to Supabase. Settings are saved to this browser as usual. The normal `/` route retains Supabase authentication and live records.

The interface uses a locally bundled Silkscreen font under the SIL Open Font License; see `src/assets/fonts/OFL.txt`. Shared interface styling lives in `src/styles/arcade.css`.
