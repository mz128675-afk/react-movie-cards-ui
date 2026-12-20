# React Movie Cards UI

A movie catalogue UI built with **React 19 + Vite** by Mirza Zubair. Browse 12
well-known movies as cards, search them, filter by genre and rating, sort them,
mark favourites and open a detail view for each film.

> **Sample data only.** There is no movie API in this project yet — REST APIs /
> `fetch` are still on my learning list, so the catalogue is a fixed,
> hand-written snapshot in `src/sampleMovies.js`. Ratings are demo values and
> the "posters" are CSS gradients, not real poster art.

## Features

- **12 sample movies** across 7 genres (Action, Animation, Comedy, Crime,
  Drama, Sci-Fi, Thriller), each with year, rating, runtime, director, cast,
  language and a short overview.
- **Live search** by title, director or cast member (try `Nolan` or
  `Tom Hanks`) — case-insensitive, updates as you type.
- **Genre filter chips** plus a **minimum-rating filter** (Any / 8.5 & up /
  8.8 & up / 9.0 & up).
- **Sorting**: Top rated, Newest first, Oldest first, Title A–Z and
  Shortest first — equal values always fall back to a predictable order.
- **Stats cards**: total movies, number of genres, average rating (8.8) and
  the top-rated film (The Shawshank Redemption, 9.3).
- **Star display** for every rating (full / half / empty stars) with a label
  badge — Masterpiece, Excellent or Great for this catalogue.
- **Favourites**: tap the star on any card; favourites are saved in
  `localStorage`, survive a refresh, and can be shown on their own with the
  "★ Favourites only" toggle. Corrupt saved data is cleaned up on load.
- **Detail view**: click a card for the full overview, director, cast and
  runtime. Close with the × button, a click outside, or the `Esc` key.
- **Empty state** with a one-click "Clear filters" when nothing matches.
- Responsive layout (cards reflow on small screens) and
  `prefers-reduced-motion` support.

## Tech used

- React 19 (hooks: `useState`, `useMemo`, `useEffect`)
- Vite (dev server + production build, relative `base` so the built site
  works on GitHub Pages under a sub-path)
- Plain CSS (navy / teal / orange theme, CSS-gradient posters)
- `localStorage` for favourites
- No fetch / REST API, no Tailwind — only tools I have already learned

The pure logic (search, filters, sorting, stats, star maths, favourite
cleanup) lives in `src/movieLogic.js`, separate from the UI, so it can be
tested without a browser.

## How to run

```bash
npm install
npm run dev      # local development server
npm test         # logic tests (node test_movies.mjs)
npm run build    # production build into dist/
npm run preview  # preview the production build
```

## Project structure

```
index.html
package.json
vite.config.js
test_movies.mjs        logic tests
src/
  main.jsx             React entry point
  App.jsx              UI: hero, stats, controls, card grid, detail modal
  sampleMovies.js      the 12-movie sample catalogue
  movieLogic.js        pure helpers (filter / sort / stats / stars / favourites)
  index.css            all styling
```
