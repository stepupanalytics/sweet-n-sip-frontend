# Sweet'N'Sip frontend

Ordering site for Sweet'N'Sip, 600-610 Western Avenue, Park Royal, London W3 0TE. Customers order and pay online, then collect from the cabin. There is no delivery.

Built with React 19, Vite 7, Tailwind v4, react-router 7, i18next and Stripe. It talks to a Medusa store API, kept in the `sweet-n-sip-backend` repo.

## Getting started


```sh
npm install
cp .env.example .env.local   # then fill it in, see below
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the dev server. |
| `npm run build` | Builds the site into `dist/`. |
| `npm run preview` | Serves the built site locally. |
| `npm run lint` | Runs ESLint. |
| `npm run format` | Formats the repo with Prettier. |

## Environment

Vite reads these when the dev server starts or when the site is built, so restart `npm run dev` or rebuild after changing them. Never commit `.env.local`; `.gitignore` already leaves it out.

| Variable | Required | What it does |
| --- | --- | --- |
| `VITE_API_BASE_URL` | yes | Medusa backend URL, e.g. `http://localhost:9000`. |
| `VITE_MEDUSA_PUBLISHABLE_KEY` | yes | Publishable key from Medusa admin, Settings, Publishable API keys. Sent as `x-publishable-api-key`. |
| `VITE_STRIPE_PUBLISHABLE_KEY` | to take payments | Stripe publishable key (`pk_test_...` or `pk_live_...`). Without it the card form can't load. |
| `VITE_APP_ENV` | no | `local` takes orders at any time, for testing. Anything else keeps to opening hours. Must match the backend's `APP_ENV`. |
| `VITE_API_TIMEOUT_MS` | no | Request timeout in ms. Default 12000. Starting checkout and completing an order always get 60 seconds. |

The backend must list this site's origin in `STORE_CORS`, or the browser blocks every request.

## Pages

| Path | Page |
| --- | --- |
| `/` | Home |
| `/menu` | Menu. `/menu#<category-handle>` opens at that category. |
| `/checkout` | Contact details and vehicle number |
| `/checkout/pay` | Card payment |
| `/track-order` | Order status, looked up by email |
| `/privacy-policy` | Privacy policy |

## Where things are

| Path | Contents |
| --- | --- |
| `src/pages/` | One component per route |
| `src/components/` | UI, grouped by page or feature |
| `src/services/` | API calls. Everything goes through `apiClient.js`. |
| `src/context/CartContext.jsx` | The cart, saved in local storage |
| `src/config/storeHours.js` | Opening hours |
| `src/utils/constants.js` | Shop name, address, links and currency |
| `src/translations/` | Text in English and Dutch |

## How it works

The API contracts are in the backend repo, under `docs/api-reference/`.

**API requests.** `apiClient.js` applies the timeout. It retries GET requests twice, with backoff, on network errors, timeouts and 5xx responses other than 503. It never retries a POST, which could place an order twice.

**Menu.** The menu comes only from `GET /store/menu`. Categories, items, prices and stock are managed in Medusa; the frontend holds no copy. If the API can't be reached, `/menu` shows an error with a retry, and the home page tiles show no prices. The menu is refetched when the tab comes back into view, at most every 30 seconds.

`menuService.js` reshapes the response for the cards. An item with more than one SKU (Milkshake, one per flavour) shows a picker, and the cart gets the chosen SKU's `variant_id`. The stock labels ("Limited stock", "Out of stock for today") are shown as the API sends them.

**Item photos.** To add a photo, set the product's thumbnail in the Medusa admin. Without one, `MenuItemImage` shows a tile with the item's initials.

**Checkout.**

1. `/checkout` sends the customer's details and items to `POST /store/checkout`. The backend holds the stock and returns a Stripe client secret and the time the payment window ends.
2. `/checkout/pay` shows Stripe's card form with a countdown to that time.
3. Once the payment succeeds, `POST /store/carts/{id}/complete` places the order and the customer goes to `/track-order`.

**Order tracking.** `POST /store/orders/lookup` returns an email's orders from the last 24 hours. While an order is in progress and the tab is in view, the page checks again every 8 seconds.

**Opening hours.** Orders are taken from 17:00 to 02:00 London time, every day. The backend checks the hours too, so change them in both repos.

**Languages.** The site always starts in English. The Dutch text is in `nl.json`, but there is no language switcher yet. Add new text to both files.

## Deployment

Every push to `main` deploys. `.github/workflows/deploy.yml` connects to the server over SSH, pulls `main` into `/var/www/sweet-n-sip-frontend`, then runs `npm ci` and `npm run build`. The build uses the env file on the server, so new variables must be added there first.

The workflow needs the `SSH_HOST`, `SSH_USER` and `SSH_PRIVATE_KEY` repository secrets.
