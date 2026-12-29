# Bombay Blokes website

Next.js 15 (App Router), Tailwind CSS 4, shadcn/ui, Lenis, GSAP, three.js. Node 24.

```bash
npm install
npm run dev
```

## Put it on Vercel

1. Add the environment variables in `.env.example`. The names match your current site, so copy the values from its Vercel project. Without them the site still builds, and every form shows "This didn't send" with an email fallback. The homepage form opens an email by design.
2. Import the repo in Vercel. No build settings to change.

Google Tag Manager, Google Analytics, the Meta pixel and the LinkedIn tag are the ones from the old site. They load only on the production deployment, from `components/site/analytics.tsx`.

## Forms

`app/api/` is copied from the `bb` repo: `contact`, `client-registration`, `career`, `calculator`, `ads-enquiry`. They write to the same Firestore collections and send the same emails. Changes from the original:

- `contact` sends the team email to hello@, bdm@ and siddique@.
- `ads-enquiry` accepts addresses such as name@brand.co.in. The original refused them.
- `calculator` emails say "On request" instead of ₹0, and add the monthly or one-time note.
- `createAdmin` is left out.
- Firebase connects on the first request, so a build works without keys. Refused emails are logged.

## Three sections

| Folder | Pages | Styles |
| --- | --- | --- |
| `app/(site)` | The new site | `app/(site)/globals.css` |
| `app/(ads)` | `/paid-marketing`, `/social-media-marketing`, as they were | `legacy/` |
| `app/(admin)` | `/admin`, `/login`, as they were. There is no public signup: to add an admin, create the login in Firebase Authentication, then a `users` document named with its user ID and `role: admin` | `legacy/` |

Each has its own root layout, so neither design's CSS reaches the other.

## Content

| What | Where |
| --- | --- |
| Jobs, blog posts, estimator questions and prices | Firestore, read by `lib/cms.ts`. Changes show within five minutes. Without `FIREBASE_SERVICE_ACCOUNT` the site uses the December 2026 copy in `content/`. |
| Case studies, services, clients, legal | `content/*.json` |
| Station names, day or night, platform props | `content/stations.ts` |
| Homepage | `components/landing/` |

New images go in `public/site`. Add their size to `content/dims.json`.

`lib/anek-devanagari.woff2` holds only the letters used on the current boards. After changing a Marathi or Hindi name, make it again from Anek Devanagari:

```bash
pip install fonttools brotli
fonttools varLib.instancer AnekDevanagari.ttf wght=700 wdth=85 -o anek-700.ttf
pyftsubset anek-700.ttf --text-file=content/stations.ts --layout-features='*' --flavor=woff2 --output-file=lib/anek-devanagari.woff2
```

## Small settings

- `PRICE_NOTE` in `lib/content.ts` prints a line under each estimator's total, such as "Per month, plus GST". Blank prints nothing.
- An estimator answer such as "Higher than 10 Lac" that has no price beside priced options shows "On request" and sends `finalPrice: 0`, as "Custom Solution" does.
- Phone fields accept Indian mobiles, landlines and foreign numbers. Mobiles go to your API as 10 digits, as before; foreign numbers go as `+` and digits.
- `line` in `content/cases.json` is the result shown on each work card and on the Clients page.
