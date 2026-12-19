# Md. Imran Hossain Emu - Academic Portfolio

This repository contains the personal academic portfolio website of **Md. Imran Hossain Emu**, Lecturer in the Department of Computer Science and Engineering at Bangladesh Army International University of Science and Technology (BAIUST).

The site presents his academic profile, education, teaching and research interests, publications, administrative experience, selected projects, certifications, photo gallery, and contact information.

## Contents

- Academic profile and research interests
- Education history
- Teaching, publications, and administrative experience
- Programming and technical skills
- Selected software projects
- Certificates and professional profiles
- Responsive photo gallery
- Light/dark mode toggle with `localStorage` persistence
- Department-filterable courses taught
- Print-ready CV export (`Save CV`)
- Floating Back-to-Top and Wishlist buttons with status modal
- Contact details and external academic links

## Project Structure

```text
.
├── index.html              # Portfolio markup, SEO meta tags, and JSON-LD schema
├── styles.css              # Light/dark theme variables, layout, responsive, and print styles
├── script.js               # Navigation, theme toggle, course filters, gallery lightbox, and wishlist
├── .nojekyll               # Disables Jekyll processing on GitHub Pages
├── Images/                 # WebP images used by the portfolio
└── README.md               # Project documentation
```

Original image files are kept in `Images/BackUpImages/` for reference. The page uses the optimized WebP files from `Images/`.

## Run Locally

No build tools or dependencies are required. Open `index.html` directly in a browser, or serve the folder with any local static server.

For example, with Python installed:

```bash
python -m http.server 8000
```

Then visit <http://localhost:8000>.

## Deployment

The repository is configured for GitHub Pages and is published from the `main` branch (with `.nojekyll` enabled for direct static serving). Changes to `index.html`, `styles.css`, `script.js`, or image assets can be committed and pushed to update the live site.

## Updating the Portfolio

1. Edit markup in `index.html`, styling/print rules in `styles.css`, or interactive behavior in `script.js`.
2. Add new image assets to `Images/` and use their relative paths in the HTML.
3. Open the page locally to check light/dark mode, print preview (`Save CV`), and desktop/mobile layouts.
4. Commit and push the changes to `main`.

## Updating the Wishlist

The floating Wishlist button (`#wishlist-fab`) and modal (`#wishlist-modal`) are defined in `index.html`, and items are configured in the `WISHLIST_ITEMS` array inside `script.js`.

Each item object supports:

- `title` *(required)*: Item name
- `category` *(optional)*: Label such as `'Gear'`, `'Book'`, `'Research'`, `'Course'`, or `'Goal'`
- `note` *(optional)*: Short description or context
- `link` *(optional)*: External URL to make the item title clickable
- `status` *(optional)*: Status mode identifier for badge styling:
  - `'planned'` — displays **On the List** (amber badge, default)
  - `'in-progress'` — displays **In Progress** (sky-blue badge)
  - `'fulfilled'` — displays **Fulfilled** (emerald badge)

## Contact

- Portfolio: <https://mdihemu.github.io/>
- Faculty profile: <https://baiust.ac.bd/imran-hossain-emu/>
- GitHub: <https://github.com/mdihemu>
