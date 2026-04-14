# Design Spec — Product Detail Redesign, Auth Gate & Home Page Live Data

**Date:** 2026-04-14  
**Status:** Approved

---

## Context

Three related improvements to the HMS storefront:

1. **Auth gate on checkout** — Orders should only be placeable by signed-in users. Currently a guest can reach `/checkout` and the logic incorrectly assumes they are logged in, producing errors or incomplete orders.

2. **Remove hardcoded product fallbacks** — `LatestProducts`, `TopSellers`, and `RecommendedProducts` all have a fallback to hardcoded `constants.js` data when the Supabase result is empty. This means the home page can silently show stale mock products instead of real ones.

3. **Product detail page redesign** — The existing `/products/[id]` page is a basic single-column layout. It needs a Modern Commerce redesign: split layout with a sticky buy panel on the right and scrollable rich content on the left, using SVG icons throughout (no emojis).

---

## 1. Auth Gate on Checkout

### Behaviour

- **Cart Sidebar "Proceed to Checkout" button**: If the user is not signed in, clicking it navigates to `/login?callbackUrl=/checkout` instead of `/checkout`.
- **Cart Page "Proceed to Checkout" button**: Same redirect if not signed in.
- **Direct URL access to `/checkout`**: If an unauthenticated user lands on `/checkout`, they are redirected to `/login?callbackUrl=/checkout`.
- After successful login, NextAuth's `callbackUrl` automatically returns the user to `/checkout`.

### Implementation notes

- Use `useSession()` in `CartSidebar` and `cart/page.tsx` to conditionally set the `href` of the Proceed to Checkout link.
- In `checkout/page.tsx`, add a `useEffect` that watches `status` — if `status === 'unauthenticated'`, call `router.push('/login?callbackUrl=/checkout')`.
- No changes to `placeOrderAction` — it already requires a session server-side and will throw if unauthenticated.

---

## 2. Remove Hardcoded Product Fallbacks

### Problem

Each section component falls back to `constants.js` mock data:

```ts
// LatestProducts.tsx:100, TopSellers.tsx:100, RecommendedProducts.tsx:100
const products = dbProducts && dbProducts.length > 0 ? dbProducts : getHardcodedProducts();
```

If Supabase returns an empty array (no products tagged `is_new`, `is_top_seller`, or `is_recommended`), the component silently renders mock data.

### Fix

Remove the fallback in all three components. When `dbProducts` is empty, render nothing (empty section) or a short "No products yet" placeholder. The home page (`app/page.tsx`) already fetches from Supabase and passes the filtered arrays down — this is correct and should remain unchanged.

**Files to change:**
- `app/components/LatestProducts.tsx` — remove `getLatestProducts()` fallback
- `app/components/TopSellers.tsx` — remove `getTopSellers()` fallback
- `app/components/RecommendedProducts.tsx` — remove `getRecommendedProducts()` fallback

---

## 3. Product Detail Page Redesign

### Layout — Split Panel

```
┌──────────────────────────────────┬─────────────────┐
│  LEFT (flex: 1, scrollable)      │  RIGHT (sticky) │
│                                  │  w-[300px]      │
│  • Image gallery + thumbnails    │  • Category     │
│  • Description                   │  • Product name │
│  • Specifications grid           │  • Star rating  │
│  • Key Features                  │  • Price        │
│  • Customer Reviews              │  • Stock badge  │
│                                  │  • Qty selector │
│                                  │  • Add to Cart  │
│                                  │  • Wishlist btn │
│                                  │  • Delivery box │
│                                  │  • Trust badges │
└──────────────────────────────────┴─────────────────┘
```

The right panel uses `position: sticky; top: 0; align-self: flex-start` so it stays in view as the user scrolls through the left column.

On mobile (`< lg`), the layout stacks: image gallery on top, buy panel below it, then content sections below that.

### Left Column — Image Gallery

- **Main image area**: Large rounded container (`aspect-square` or fixed height `420px` on desktop), light blue-tinted background, product image centered with `object-contain`.
- **Navigation arrows**: Left/right chevron buttons overlaid on the main image. Since products currently have one image in Supabase, both arrows are rendered but clicking them is a no-op (they are wired up for future multi-image support via a `currentIndex` state).
- **Badges**: "In Stock" badge (green) top-left, "New Arrival" badge (blue) top-right — shown conditionally based on `product.is_new` and stock status.
- **Thumbnail strip**: Row of 4 thumbnail slots below the main image. Currently all show the same image (repeated). Each thumbnail is clickable and sets `currentIndex`. A "+" add slot is shown last (visual only, non-functional).

### Left Column — Content Sections

Each section is separated by a top border and has a coloured icon + bold title.

| Section | Icon colour | Content |
|---|---|---|
| Description | Blue | `product.description` text |
| Specifications | Green | 2-column grid of `key: value` pairs from `product.specifications` JSONB. Renders nothing if empty. |
| Key Features | Amber | Hardcoded list of 5 medical-grade feature bullets (same as current page) |
| Customer Reviews | Purple | Rating summary bar chart + 3 hardcoded review cards (same as current) |

### Right Column — Sticky Buy Panel

| Element | Detail |
|---|---|
| Category label | `product.category`, blue, uppercase |
| Product name | `product.name`, large bold |
| Star rating row | Stars + numeric rating + review count |
| Price | `AED {toAED(product.price)}`, large blue, "Includes VAT" sub-label |
| Stock badge | Pulsing green dot + "In Stock — Ready to ship" |
| Quantity selector | Minus / value / Plus, styled pill control |
| Add to Cart button | Full-width navy button with cart SVG icon |
| Wishlist button | Full-width ghost button with heart SVG icon |
| Delivery info box | Three rows: Free delivery threshold / Estimated date / 30-day returns — each with a coloured icon |
| Trust badges | Row of 3: Lock (Secure Payment) / Shield (Authentic) / Activity (Medical Grade) |

### Icons

All icons are inline SVGs (Lucide-style, `stroke-width="2"`, `fill="none"`). No emojis anywhere on the page.

### Reused from current page

- `AddToCartSection` component is replaced by inline quantity + button logic in the right panel (to keep the sticky layout self-contained).
- `Breadcrumbs` component stays at the top.
- `RecommendedProducts` section stays at the bottom of the page (below the split layout).
- `Rating` component stays for the star display.

### Data source

All product data comes from Supabase via the existing server-side fetch in `app/products/[id]/page.tsx`. No changes to the data fetching logic — only the presentation layer changes.

---

## Out of Scope

- Real multi-image gallery (requires `product_images` table — future work)
- Real customer review system (requires `reviews` table — future work)
- Wishlist persistence (WishlistContext already exists — wiring is a future task)
- Payment processing integration

---

## Verification

| Test | Expected result |
|---|---|
| Guest clicks "Proceed to Checkout" in cart sidebar | Redirected to `/login?callbackUrl=/checkout` |
| Guest visits `/checkout` directly | Redirected to `/login?callbackUrl=/checkout` |
| After login, redirected back to `/checkout` | Checkout loads correctly |
| Home page with no `is_new` products in DB | "Latest Arrivals" section renders empty (no fallback mock data) |
| Home page with real `is_new` products | Correct Supabase products shown |
| Product detail page on desktop | Split layout: left scrolls, right panel stays fixed |
| Product detail page on mobile | Stacked: image → buy panel → content sections |
| Add to Cart from detail page | Correct Supabase product ID stored in cart, correct product shown in cart sidebar |
