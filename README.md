# Bombay Tyres — website

A rebuild of [bombaytyres.com](https://bombaytyres.com) as a showroom-style marketing site. Shopping, cart and checkout stay on the existing Shopify store: every size, product and policy link points there, so prices and stock are always live.

## What's on it
| Page | Highlights |
|---|---|
| `index.html` | A 3D alloy wheel and tyre built in code (Three.js). Scrolling makes it spin up, explode into parts, grow from 12″ to 20″ and change finish, with a live tachometer HUD. Below it: the scroll-driven **size dial**, the **wheel wall** (real product photos that roll as you scroll), a red **pit stop** for free fitting/alignment/balancing with animated icons, **odometer** counters, a **tread** brand marquee, the four stores on a **Western line route**, and a **WhatsApp quote builder** |
| `wheels.html` | **Wheel studio**: drag to orbit, pick finish, spoke style and size, toggle exploded view. Size tiles with "from" prices and a **shop-by-car** picker |
| `stores.html` | All 4 stores on the route with real shop photos and directions |
| `about.html` | Story, numbers, 4 reasons, tyre brands |
| `contact.html` | Call / WhatsApp / Instagram, plus the quote builder |

Content lives in `src/data.js`. Header and footer live in `partials/`.

## Stack
Vite (multi-page static) · Three.js · GSAP + ScrollTrigger + SplitText · Lenis

## Run
```bash
npm install
npm run dev
npm run build   # → dist/
```

## Deploy
Import on [Vercel](https://vercel.com/new), preset Vite.

## Notes
- The wheel cut-outs in `public/wheels/` and store photos in `public/img/` come from the current site.
- "From" prices are the lowest listed per size in November 2026. Update `sizes` in `src/data.js` if they change.
- The car → size suggestions use the store's own "Shop by car" tags.
