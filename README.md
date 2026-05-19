# create a store with

A polished React + Vite storefront with a built-in admin dashboard. The project is intentionally small and self-contained so it can be reviewed quickly as a portfolio piece without any accounts, API keys, databases, or paid services.

## Features

- Responsive storefront with search, category filters, product cards, stock-aware cart controls, and demo checkout.
- Admin dashboard with revenue, order, low-stock, and inventory-value metrics.
- Inventory table with quick stock adjustments and low-stock indicators.
- Order queue with editable fulfillment status.
- Local SVG product artwork and localStorage persistence for a realistic demo flow.
- Accessible labels, keyboard-friendly controls, and mobile layouts.

## Screenshots

These screenshots are captured from the production build and checked by AI for blank, broken, or badly cropped output.

### Desktop

![Desktop screenshot](docs/screenshots/desktop.png)

### Mobile

![Mobile screenshot](docs/screenshots/mobile.png)

## How to Run Locally

```bash
npm install
npm run dev
```

Open the local URL shown by Vite, usually `http://127.0.0.1:5173`.

To create a production build:

```bash
npm run build
```

## Project Structure

```text
.
|-- docs/
|   |-- BUILD_NOTES.md
|   |-- SCREENSHOT_QA.json
|   |-- SCREENSHOTS.md
|   `-- screenshots/
|       |-- desktop.png
|       `-- mobile.png
|-- src/
|   |-- assets/
|   |   `-- Product SVG artwork
|   |-- App.jsx
|   |-- main.jsx
|   `-- styles.css
|-- index.html
|-- package.json
|-- vite.config.js
`-- README.md
```

## What This Demonstrates to Employers

- Building a complete React app from a small product prompt.
- Turning static data into useful ecommerce and admin workflows.
- Managing state, derived totals, filtering, inventory updates, and local persistence.
- Designing a responsive UI with practical accessibility details.
- Keeping scope focused while still shipping a usable, polished portfolio project.
