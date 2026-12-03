# How to edit the website from the code

## Daily workflow
1. Open the project folder in a code editor (VS Code is free).
2. In a terminal inside the folder run `npm run dev` and open the address it prints.
3. Edit a file and **save**. The browser updates by itself within a second.
4. If you broke something, the terminal and the browser show the error with the file name and line.
5. When happy: `npm run build` checks everything. Then deploy (see DEPLOYMENT.md).

**Content is NOT in the code.** Products, prices, images, banners, offers, coupons, branches, delivery, payments, "Why choose us" wording, phone numbers, and orders are edited in the admin dashboard (/admin) and live in the database. Only design, layout and fixed interface texts are in the code.

## Where things are
| I want to change… | File |
|---|---|
| Brand colors (navy, gold, sale red, backgrounds) | `src/index.css` → the `@theme { … }` block |
| Fonts | `index.html` (font link) and `src/index.css` (`--font-sans`) |
| Logo | replace `public/logo.png` (512px) and `public/logo-128.png`; browser tab icon is `public/favicon.png` |
| Fixed interface texts, Arabic | `src/i18n/ar.json` |
| Fixed interface texts, English | `src/i18n/en.json` |
| Top bar, menu links, search, cart icon | `src/components/layout/Header.tsx` |
| Footer | `src/components/layout/Footer.tsx` |
| Floating WhatsApp button | `src/components/layout/WhatsAppButton.tsx` |
| Homepage section order and layout | `src/pages/Home.tsx` |
| Product card (hover effect, sale badge, price colors) | `src/components/ui/ProductCard.tsx` |
| Product page | `src/pages/ProductDetail.tsx` |
| Products list and filters | `src/pages/Products.tsx` |
| Cart / Checkout / Order confirmation | `src/pages/Cart.tsx`, `Checkout.tsx`, `OrderConfirmation.tsx` |
| Customer account area | `src/pages/Account.tsx` |
| Login / Register | `src/pages/Auth.tsx` |
| About / Contact pages | `src/pages/About.tsx`, `src/pages/Contact.tsx` |
| Admin dashboard pages | `src/pages/admin/` |
| Which pages exist (URLs) | `src/App.tsx` |

## Common edits
**Change a color:** in `src/index.css`, e.g. `--color-sale: #d32f2f;` is the sale red; `--color-navy-800` is the main navy; `--color-gold-500` is the gold. Change the hex value and save.

**Change a hover effect:** in `ProductCard.tsx` look for classes starting with `hover:` or `group-hover:` (for example `hover:-translate-y-1` lifts the card, `group-hover:scale-110` zooms the image). Remove or change them.

**Reorder or remove homepage sections:** in `Home.tsx`, each block is a `<Section …>`. Move a block up or down, or delete it.

**Change a text:** search the project for the text (in VS Code: Ctrl+Shift+F). Interface texts using `t('…')` live in `src/i18n/*.json`; other texts are written directly in the page file.

**Add a menu link:** `links` array in `Header.tsx`.

## Rules to avoid breaking things
- Never put secret keys in the code. Only the two values in `.env.local` are used, and they are public by design.
- Prices, totals, stock and permissions are enforced on the server (database functions). Editing the browser code cannot change them.
- If a change breaks the site, undo it (Ctrl+Z) or restore the file from the zip.
