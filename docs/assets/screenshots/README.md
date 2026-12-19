# Screenshot gallery assets

This folder is the intended location for genuine application screenshots used in the root [`README.md`](../../../README.md). No product screenshots have been captured yet.

`placeholder.svg` is a neutral placeholder shown in the README gallery. It is **not** a product screenshot. Replace it only with real captures from the running application.

`architecture.svg` is a generated system diagram based on the source code and the README architecture. It is not a product screenshot.

## Planned captures

| File | Page | Route | Suggested view |
| --- | --- | --- | --- |
| `home-showcase.png` | Home showcase | `/` | Desktop, light mode, hero deck and category bands |
| `search.png` | Search and discovery | `/search` | Desktop, search dialog or results with a query |
| `product-detail.png` | Product detail | `/[category]/[id]` | Desktop, gallery, color and size controls, add to bag |
| `bag.png` | Bag and cart | `/cart` or open bag drawer | Desktop, line items, quantity steppers, checkout button |
| `checkout-result.png` | Checkout hand-off and confirmation | `/result` | Checkout hand-off or paid order confirmation |
| `orders.png` | Orders | `/orders` | Desktop, order history and status timeline |
| `admin-product-form.png` | Admin product form | `/admin/products/create` | Desktop, catalog fields and variant editing |
| `auth.png` | Authentication and mobile navigation | `/login` | Sign-in page, plus optional mobile menu capture |

## Blocked or unavailable captures

- `admin-dashboard.png`: no admin dashboard route exists in this revision. The admin UI has only `/admin/products/create` and `/admin/products/[id]/edit`. No dashboard screenshot was captured because there is no dashboard page to capture. The `admin-product-form.png` slot above covers the real admin product form.

## Capture guidelines

1. Run the app locally with `npm run dev` against a disposable database and demo catalog data.
2. Use only seeded or synthetic data. Do not show real customer names, emails, addresses, order ids, keys, tokens, or production URLs.
3. Capture desktop views at about 1440 x 900 and mobile views at about 390 x 844. Prefer light mode unless the screenshot shows the dark theme on purpose.
4. Use PNG or WebP, keep the browser chrome out of the frame, and optimize files before committing.
5. Save each file in this folder using the planned filename.
6. Replace the matching placeholder block in the root README with an image tag such as:

   ```html
   <img src="docs/assets/screenshots/home-showcase.png" width="100%" alt="ShopPilot AI home showcase with hero product and category bands" />
   ```

7. Delete the placeholder blocks once every slot has a real capture. Keep `placeholder.svg` only if some slots remain pending.
