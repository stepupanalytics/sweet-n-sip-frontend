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
| `VITE_API_BASE_URL` | yes | Medusa backend URL, e.g. `https://api.example.co.uk`. |
| `VITE_MEDUSA_PUBLISHABLE_KEY` | yes | Publishable key from Medusa admin, Settings, Publishable API keys. Sent as `x-publishable-api-key`. |
| `VITE_API_TIMEOUT_MS` | no | Request timeout in ms. Default 12000. |

The backend must list this site's origin in `STORE_CORS`, or the browser blocks every request.

All requests go through `src/services/apiClient.js`. It applies the timeout and retries GET requests twice, with backoff, on network errors, timeouts and 5xx responses.

## Menu

The menu comes only from the backend: `GET /store/menu` (see `docs/api-reference/menu.md` in the backend repo). Categories, items, prices and stock are all managed in Medusa; the frontend holds no copy. If the API can't be reached, `/menu` shows an error with a retry, and the home page tiles show no prices.

`src/services/menuService.js` reshapes the response for the cards. An item with more than one SKU (Milkshake, one per flavour) shows a picker, and the cart gets the chosen SKU's `variant_id`. The stock labels ("Limited stock", "Out of stock for today") are shown as the API sends them. The menu is refetched when the tab comes back into view, at most every 30 seconds.

## Item photos

With no photo, `MenuItemImage` shows a designed tile with the item's initials. To add a photo, set the product's thumbnail in the Medusa admin.
