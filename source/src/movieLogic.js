// Pure helpers for the Movie Cards UI. Kept separate from App.jsx so every
// rule can be unit-tested in Node (see test_movies.mjs) without a browser.

export const SORT_OPTIONS = [
  { value: 'rating-desc', label: 'Top rated' },
  { value: 'year-desc', label: 'Newest first' },
  { value: 'year-asc', label: 'Oldest first' },
  { value: 'title-asc', label: 'Title A–Z' },
  { value: 'duration-asc', label: 'Shortest first' },
]

export const RATING_OPTIONS = [
  { value: 0, label: 'Any rating' },
  { value: 8.5, label: '8.5 & up' },
  { value: 8.8, label: '8.8 & up' },
  { value: 9, label: '9.0 & up' },
]

const byTitle = (a, b) => a.title.localeCompare(b.title)

/** Unique genres in alphabetical order, e.g. ['Action', 'Animation', ...]. */
export function getGenres(movies) {
  return [...new Set(movies.map((movie) => movie.genre))].sort((a, b) =>
    a.localeCompare(b),
  )
}

/**
 * Filter by free-text query (title, director or cast), genre, minimum rating
 * and optionally favourites only. Query matching is case-insensitive and
 * ignores surrounding spaces. An empty query matches everything.
 */
export function filterMovies(
  movies,
  { query = '', genre = 'All', minRating = 0, favouritesOnly = false, favourites = [] } = {},
) {
  const needle = String(query).trim().toLowerCase()
  const favouriteSet = new Set(favourites)
  return movies.filter((movie) => {
    if (genre !== 'All' && movie.genre !== genre) return false
    if (movie.rating < minRating) return false
    if (favouritesOnly && !favouriteSet.has(movie.id)) return false
    if (!needle) return true
    const haystack = [movie.title, movie.director, ...movie.cast]
      .join(' ')
      .toLowerCase()
    return haystack.includes(needle)
  })
}

/**
 * Return a NEW sorted array (the input is never mutated). Every sort falls
 * back to title A–Z so equal values always appear in a stable, predictable
 * order. Unknown sort values fall back to top rated.
 */
export function sortMovies(movies, sort = 'rating-desc') {
  const sorted = [...movies]
  switch (sort) {
    case 'year-desc':
      sorted.sort((a, b) => b.year - a.year || b.rating - a.rating || byTitle(a, b))
      break
    case 'year-asc':
      sorted.sort((a, b) => a.year - b.year || b.rating - a.rating || byTitle(a, b))
      break
    case 'title-asc':
      sorted.sort(byTitle)
      break
    case 'duration-asc':
      sorted.sort((a, b) => a.duration - b.duration || byTitle(a, b))
      break
    case 'rating-desc':
    default:
      sorted.sort((a, b) => b.rating - a.rating || b.year - a.year || byTitle(a, b))
      break
  }
  return sorted
}

/** Headline numbers for the stats cards. Safe on an empty list. */
export function movieStats(movies) {
  if (!movies.length) {
    return { total: 0, genres: 0, averageRating: 0, topMovie: null, newestYear: null }
  }
  const totalRating = movies.reduce((sum, movie) => sum + movie.rating, 0)
  const topMovie = sortMovies(movies, 'rating-desc')[0]
  return {
    total: movies.length,
    genres: getGenres(movies).length,
    averageRating: totalRating / movies.length,
    topMovie,
    newestYear: Math.max(...movies.map((movie) => movie.year)),
  }
}

/** 142 -> "2h 22m", 88 -> "1h 28m", 45 -> "45m", 120 -> "2h". */
export function formatDuration(minutes) {
  const total = Math.max(0, Math.round(Number(minutes) || 0))
  const hours = Math.floor(total / 60)
  const mins = total % 60
  if (hours === 0) return `${mins}m`
  if (mins === 0) return `${hours}h`
  return `${hours}h ${mins}m`
}

/** Short label for a rating badge. */
export function ratingLabel(rating) {
  if (rating >= 9) return 'Masterpiece'
  if (rating >= 8.5) return 'Excellent'
  if (rating >= 8) return 'Great'
  if (rating >= 7) return 'Good'
  return 'Average'
}

/**
 * Five-star display for a 0–10 rating: full stars, at most one half star,
 * then empty stars. 9.3 -> ★★★★★ (4.65 rounds to 4.5? no: 9.3/2 = 4.65,
 * nearest half is 4.5, shown as 4 full + 1 half). Returns an array of
 * 'full' | 'half' | 'empty' with length 5.
 */
export function starsForRating(rating) {
  const clamped = Math.min(10, Math.max(0, Number(rating) || 0))
  const halves = Math.round(clamped) // rating/2 in half-star units = rating
  const full = Math.floor(halves / 2)
  const half = halves % 2
  const stars = []
  for (let i = 0; i < full; i += 1) stars.push('full')
  if (half) stars.push('half')
  while (stars.length < 5) stars.push('empty')
  return stars.slice(0, 5)
}

/** Add the id if absent, remove it if present. Never mutates the input. */
export function toggleFavourite(favourites, id) {
  return favourites.includes(id)
    ? favourites.filter((fav) => fav !== id)
    : [...favourites, id]
}

/**
 * Clean up favourite ids read back from localStorage: keep only ids that
 * exist in the catalogue, drop duplicates and anything that is not a number.
 */
export function sanitiseFavourites(value, movies) {
  if (!Array.isArray(value)) return []
  const validIds = new Set(movies.map((movie) => movie.id))
  return [...new Set(value.filter((id) => validIds.has(id)))]
}
