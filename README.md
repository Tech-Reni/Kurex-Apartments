# Kurex Apartment

Website for **Kurex Apartment**, a fully serviced 4-bedroom shortlet duplex in Sea Flow Estate, Ifako Gbagada, Lagos. Live at **https://kurexapartment.com**.

It is a static site (HTML, CSS and vanilla JS) with no build step. Bookings go through WhatsApp with a pre-filled message.

## Updating details

Contact details, the nightly rate, map location and social links are all in [`js/config.js`](js/config.js). Change a value there and it updates everywhere on the site.

## Structure

| Path | What it is |
| --- | --- |
| `index.html` | The page, plus SEO meta tags and structured data |
| `css/style.css` | All styles |
| `js/main.js` | Interactions: room tour, gallery, booking forms, map marker |
| `assets/img/home/` | Apartment photos (full size) and `sm/` thumbnails |
| `assets/og-image.jpg` | Link-preview image (1200×630) |
| `assets/logo/` | Logo files |
| `robots.txt`, `sitemap.xml`, `site.webmanifest` | Search engine and browser files |

## Deploying

Hosted on **GitHub Pages** from the `main` branch, using the custom domain in [`CNAME`](CNAME). Every push to `main` goes live within a minute or two.

If the domain changes, update `CNAME`, plus the absolute URLs in `index.html` (canonical, Open Graph, structured data), `robots.txt` and `sitemap.xml`.
