# Sweet'N'Sip frontend

Ordering site for Sweet'N'Sip, 600-610 Western Avenue, Park Royal, London W3 0TE.
React 19, Vite 7, Tailwind v4, react-router 7, i18next (en, nl). It talks to a Medusa store API.

```sh
npm install
cp .env.example .env.local   # then fill it in, see below
npm run dev
npm run build                # output in dist/
```

Pages: `/` (home), `/menu`, `/checkout`, `/checkout/pay`, `/track-order`, `/privacy-policy`.

## Environment

Vite reads these when the dev server starts or when the site is built, so restart `npm run dev` or rebuild after changing them. Never commit `.env.local`; `.gitignore` already leaves it out.

| Variable | Required | What it does |
| --- | --- | --- |
| `VITE_API_BASE_URL` | for live ordering | Medusa backend URL, e.g. `https://api.example.co.uk`. |
| `VITE_MEDUSA_PUBLISHABLE_KEY` | for live ordering | Publishable key from Medusa admin, Settings, Publishable API keys. Sent as `x-publishable-api-key`. |
| `VITE_API_TIMEOUT_MS` | no | Request timeout in ms. Default 12000. |

The backend must list this site's origin in `STORE_CORS`, or the browser blocks every request.

All requests go through `src/services/apiClient.js`. It applies the timeout and retries GET requests twice, with backoff, on network errors, timeouts and 5xx responses.

## Running without a backend

If `VITE_API_BASE_URL` is empty, or the API can't be reached, `/menu` shows the print menu from `src/data/fallbackMenu.js`: every section, item, price and description. The page tells visitors that online ordering is being set up. The fallback items have no real variant ids, so checkout only works against a live backend.

## Item photos

Each menu item has one `image` field. With no photo, `MenuItemImage` shows a designed tile with the item's initials. To add photos, set `image` (or the Medusa product thumbnail) to the photo's URL.
