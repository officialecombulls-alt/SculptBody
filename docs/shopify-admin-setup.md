# Shopify admin setup for the Sculptbodywears store

Every key, amount and name below is copied from the code. Change one here and it has to change in the code too.

Things that update by themselves once you save them in Shopify: product photos, prices, compare-at prices, shades, sizes, section photos, reviews and policies. Things that need a code change: page copy, layout, the size chart, the sale end time and the bundle discount amounts.

The site itself is the Hydrogen storefront (sculptbodywears.store once the domain is connected). The Online Store theme ("View your store") is a separate site and doesn't show these pages.

## 1. The product

**Products → Sculpt Bodysuit**

- **Handle** (Search engine listing → URL handle): `sculptbodysuit`. The landing page is `/products/sculptbodysuit` (the old `/lp/sculptbodysuit` address redirects there), and the page finds the product by this handle. If the handle is different, the page shows "Page not found": tell me and I'll change `LP_PRODUCT_HANDLE` in `app/lib/lp-config.ts`.
- **Options**
  - First option named **Color**, with values **cocoa**, **carbon black**, **blush pink**. These names pick the gallery tint, the shade descriptions and how the page writes the name (`SHADE_STYLES`: "Cocoa", "Carbon Black", "Blush Pink"). Renaming a colour in Shopify needs the same change there. The swatch colours come from Shopify.
  - Second option named **Size**, with values **XS**, **S**, **M**, **L**, **XL**, **2XL**, **3XL**, one variant per colour and size. They must match the size chart (`SIZE_CHART[].orderAs`).
- **Variant images:** give every variant the photo of its shade. Picking a shade on the page jumps to that photo, and the shade cards use it.
- **Media order:** the first image is the first thing people see. The page shows up to 20 images.
- **Price and compare-at price:** set on every variant. The page reads them from Shopify; nothing is typed into the code. With a compare-at price, the page shows the struck-through "Regular price" and measures the % OFF against it.
- **Shipping:** tick **This is a physical product** and enter the packed weight. Without it, checkout asks only for a billing address and charges no shipping.
- **Sales channels:** the product must be available on the **Hydrogen** storefront.

## 2. Bundle discounts

The store has two automatic discounts (**Discounts**). Each takes a fixed amount off the **whole order**:

| Title | Value | Minimum purchase requirement | Works out to |
|---|---|---|---|
| Mid-Thigh Bodysuit Buy 2 | **$5.00** off the order | **2** bodysuits | $2.50 off each |
| Mid-Thigh Bodysuit Buy 3 | **$10.00** off the order | **3** bodysuits | $3.33 off each |

- The page shows these as `BUNDLE_TIERS[].discountPerUnit` in `app/lib/lp-config.ts` (`5 / 2` and `10 / 3`). The page only displays them; Shopify charges them. Change a discount in Shopify and the code has to change too, or the page and checkout will disagree.
- **Checked with test carts on 2026-12-04** (at $35.00 each, mixed shades and sizes): 1 bodysuit = **$35.00**, 2 = **$65.00**, 3 = **$95.00**.
- **Combinations:** keep the two discounts from stacking, so a 3-bodysuit order gets only the $10.

## 3. Section photos (metafields)

Every photo slot already has a built-in default photo, so the pages are complete without uploading anything. Upload a photo into a metafield only to replace a slot's default. It replaces that one slot; the others keep their defaults.

**Settings → Metafields and metaobjects → Products → Add definition.** One definition per row:

| Name | Namespace and key (edit it to exactly this) | Type | Storefront access |
|---|---|---|---|
| LP Bento images | `custom.lp_bento_images` | File → **List of files** | **On** |
| LP Before image | `custom.lp_before_image` | File → **One file** | **On** |
| LP After image | `custom.lp_after_image` | File → **One file** | **On** |
| LP Compression image | `custom.lp_compression_image` | File → **One file** | **On** |
| Home hero image | `custom.home_hero_image` | File → **One file** | **On** |
| Home benefit images | `custom.home_benefit_images` | File → **List of files** | **On** |
| Home look images | `custom.home_look_images` | File → **List of files** | **On** |
| Home closing image | `custom.home_closing_image` | File → **One file** | **On** |

Shopify fills in the key from the name, so edit it to match the table exactly. Then open the product, scroll down to **Metafields**, and upload the photos.

**Landing page slots** (defaults in `LP_DEFAULT_IMAGES`):

- **LP Bento images:** four photos, in this order: 1. full silhouette (portrait, at least 1024 × 1536), 2. close-up of the cups and straps (wide, at least 1536 × 1024), 3. smooth line under a fitted dress (square, at least 1200 × 1200), 4. bodysuit detail (square, at least 1200 × 1200).
- **LP Before image / LP After image:** the same person, outfit, pose, camera position and light, without and then with the bodysuit. Square, at least 1254 × 1254, subject centred.
- **LP Compression image:** the bodysuit on a model, portrait, at least 1122 × 1402, subject centred with room on both sides for the four callout labels.

**Home page slots** (defaults in `HOME_DEFAULT_IMAGES`):

- **Home hero image:** the big portrait at the top of the home page. Portrait, at least 1200 × 1311. Keep the bottom-left corner calm, because the product card sits there.
- **Home benefit images:** three photos, in this order: 1. the built-in cups and straps, 2. side view of waist and hips, 3. a fitted dress.
- **Home look images:** four 3:4 portraits (at least 1086 × 1448), in this order: 1. linen layers and shorts, 2. jeans and a tucked tee, 3. slip dress, 4. workwear.
- **Home closing image:** no default. Until you upload one, the closing section shows its built-in placeholder. Suggested: three folded bodysuits (Cocoa, Black, Nude) side by side, landscape, at least 1200 × 900.

The "Shop by shade" cards use each shade's **variant image**, and the customer photos in "What customers say" are the photos attached to your Reviews entries, so neither needs a metafield.

**Important:** the default photos are files in another store's Shopify Files (CDN folder `0967/0993/5399`), not Sculptbodywears'. They keep working only as long as those files stay there. To make Sculptbodywears independent, upload them into Sculptbodywears' **Content → Files** and tell me the new links, or upload them straight into the metafields above.

## 4. Reviews (only real ones)

**Settings → Metafields and metaobjects → Metaobjects → Add definition.** Name it "Reviews", with type `reviews`:

| Field | Key | Type | Required |
|---|---|---|---|
| Name | `name` | Single line text | Yes |
| Rating | `rating` | Rating (1–5) | Yes |
| Review | `review` | Multi-line text | Yes |
| Title | `title` | Single line text | No |
| Photo | `photo` | File, One, Images | No |
| Verified | `verified` | True or false | No |
| Location | `location` | Single line text | No |
| Date | `date` | Date | No |

- **Options:** turn on **Storefronts access** and **Active-draft status**.
- **Adding reviews:** add each one under **Content → Metaobjects → Reviews** and set it to **Active**. Drafts don't show.
- **Rating and count:** the stars are the average of the Active entries' ratings, rounded to one decimal. The count is the number of Active entries (`REVIEW_COUNT_TOTAL` is `null`). When Sculptbodywears has its own real review total, tell me and I'll set `REVIEW_COUNT_TOTAL` to it.
- **When the section appears:** with no Active entries, the rating lines and both review sections stay hidden.

## 5. Shipping and Markets

- **Settings → Shipping and delivery:** for every zone you ship to, add a free rate, for example "Free shipping (with tracking)" at **$0.00**. The pages promise free worldwide shipping and arrival **4 days** after the order (`DELIVERY_DAYS`).
- **Settings → Markets:** every country you ship to must be in an active market, or it can't check out.

## 6. Store basics

- **Online Store → Preferences → Password protection:** off.
- **Settings → Payments:** an active payment provider.
- **Settings → Policies:** save text for **Refund**, **Shipping**, **Privacy** and **Terms of service**. Footer links to an unsaved policy show "Page not found".

## 7. Domains (sculptbodywears.store)

The Hydrogen storefront serves the whole site: the home page at `sculptbodywears.store/` and the bodysuit page at `sculptbodywears.store/products/sculptbodysuit`. Checkout stays on Shopify, so it needs its own subdomain.

1. **Add a checkout subdomain.** At your domain provider, add a **CNAME** record: name `checkout`, value `shops.myshopify.com`. Then in **Settings → Domains → Connect existing domain**, enter `checkout.sculptbodywears.store`.
2. **Make it the Online Store's primary domain.** In **Settings → Domains**, open `checkout.sculptbodywears.store` and choose **Set as primary**. Checkout then runs on `checkout.sculptbodywears.store` instead of `myshopify.com`.
3. **Give sculptbodywears.store to Hydrogen.** Go to **Sales channels → Hydrogen → (your storefront) → Storefront settings → Domains**. Add `sculptbodywears.store` and `www.sculptbodywears.store` and assign both to **Production**. Shopify shows any DNS records it needs; add those at your domain provider too.
4. **Wait, then check.** DNS can take up to an hour. `https://sculptbodywears.store` should then show the home page, and **Shop the bodysuit** should open the product page.

After step 3 the Online Store theme is no longer served on sculptbodywears.store. `sculptbodywears.store/products/sculptbodysuit` redirects to the landing page; other theme pages (collections, other products, blog, `/pages/...`) show "Page not found".

## 8. Sales

There is no sale running, so the pages show no sale wording or timers. For a sale, tell me its name and exact end time with timezone (`SALE_NAME`, `SALE_END`). At the end time the sale wording disappears by itself; end or change the automatic discounts and compare-at prices in Shopify at the same time, or the page and checkout will disagree.
