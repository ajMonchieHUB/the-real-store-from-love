# The Real Store

Static storefront built with HTML, CSS, JavaScript, and a static JSON catalog.

## Qualifies as a static website

This project:

- shows items for sale
- shows product photos
- shows prices
- shows seller contact information
- shows location
- provides a Message Seller link
- supports client-side search and category filtering

This project does not use:

- user login
- databases
- backend APIs
- server-side uploads
- online checkout
- payment processing

## Structure

- `index.html`
- `css/styles.css`
- `js/app.js`
- `uploads/*`
- `data/products.json`

## Data source

The product titles, prices, descriptions, and images were copied from the existing `SellingAppPH` project and converted into static data.

## Preview

Host on any static host such as GitHub Pages, Netlify, Vercel static hosting, or Cloudflare Pages.

If you open `index.html` directly with `file://`, this project now falls back to embedded product data for preview.
If your browser still blocks local script behavior, preview it with a simple local static server instead.

Example:

```bash
cd /Users/theva/CODING\ CODING/the-real-store
python3 -m http.server 8000
```

Then open:

- `http://localhost:8000`

## Add a product locally

Use the local helper script before you push to GitHub:

```bash
cd /Users/theva/CODING\ CODING/the-real-store
node tools/add-product.mjs
```

The script will ask for the product details and an image file path. It copies the image into `uploads`, updates `data/products.json`, and updates the local `file://` preview fallback inside `index.html`.

After checking the site locally, publish the changes:

```bash
git add .
git commit -m "Add product"
git push
```

## Why this is safe for GitHub Pages

GitHub Pages only serves files from your repository. Visitors can download and view your public files, but they cannot write to your repository, update `products.json`, or upload images unless they have write access to your GitHub repo.

Keep update tools like `tools/add-product.mjs` as local workflow helpers. Do not put GitHub tokens, passwords, API keys, or upload secrets in browser JavaScript.
