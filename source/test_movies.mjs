// Logic tests for the React Movie Cards UI. Run with: npm test
// (or: node test_movies.mjs)
import { SAMPLE_MOVIES } from './src/sampleMovies.js'
import {
  filterMovies,
  formatDuration,
  getGenres,
  movieStats,
  ratingLabel,
  sanitiseFavourites,
  sortMovies,
  starsForRating,
  toggleFavourite,
} from './src/movieLogic.js'

let passed = 0
let failed = 0

function check(name, condition) {
  if (condition) {
    passed += 1
  } else {
    failed += 1
    console.error(`FAIL: ${name}`)
  }
}

function titles(movies) {
  return movies.map((movie) => movie.title)
}

// ---- Sample data integrity -------------------------------------------------
check('12 sample movies', SAMPLE_MOVIES.length === 12)
check(
  'ids are unique 1..12',
  new Set(SAMPLE_MOVIES.map((m) => m.id)).size === 12 &&
    SAMPLE_MOVIES.every((m) => m.id >= 1 && m.id <= 12),
)
check(
  'every movie has title/year/genre/director/cast/language/overview',
  SAMPLE_MOVIES.every(
    (m) =>
      m.title &&
      m.year > 1900 &&
      m.genre &&
      m.director &&
      Array.isArray(m.cast) &&
      m.cast.length >= 2 &&
      m.language &&
      m.overview.length > 30,
  ),
)
check(
  'every rating is 0..10 with one decimal, duration positive',
  SAMPLE_MOVIES.every(
    (m) => m.rating >= 0 && m.rating <= 10 && m.duration > 0,
  ),
)
check(
  'ratings sum to exactly 105.0 (average 8.75)',
  Math.abs(SAMPLE_MOVIES.reduce((s, m) => s + m.rating, 0) - 105) < 1e-9,
)

// ---- Genres ----------------------------------------------------------------
check(
  '7 genres alphabetical',
  JSON.stringify(getGenres(SAMPLE_MOVIES)) ===
    JSON.stringify([
      'Action',
      'Animation',
      'Comedy',
      'Crime',
      'Drama',
      'Sci-Fi',
      'Thriller',
    ]),
)
check('genres of empty list', getGenres([]).length === 0)

// ---- Stats -----------------------------------------------------------------
const stats = movieStats(SAMPLE_MOVIES)
check('stats total 12', stats.total === 12)
check('stats genres 7', stats.genres === 7)
check('stats average 8.75', Math.abs(stats.averageRating - 8.75) < 1e-9)
check('stats average shows 8.8', stats.averageRating.toFixed(1) === '8.8')
check(
  'top movie is Shawshank 9.3',
  stats.topMovie.title === 'The Shawshank Redemption' && stats.topMovie.rating === 9.3,
)
check('newest year 2019 (Parasite)', stats.newestYear === 2019)
const emptyStats = movieStats([])
check(
  'empty stats are safe',
  emptyStats.total === 0 && emptyStats.topMovie === null && emptyStats.averageRating === 0,
)

// ---- Search ----------------------------------------------------------------
check(
  'search "nolan" finds his 3 films',
  titles(filterMovies(SAMPLE_MOVIES, { query: 'nolan' })).sort().join('|') ===
    'Inception|Interstellar|The Dark Knight',
)
check(
  'search is case/space insensitive',
  filterMovies(SAMPLE_MOVIES, { query: '  NOLAN ' }).length === 3,
)
check(
  'search by cast: Tom Hanks -> Forrest Gump + Toy Story',
  titles(filterMovies(SAMPLE_MOVIES, { query: 'tom hanks' })).sort().join('|') ===
    'Forrest Gump|Toy Story',
)
check(
  'search by title fragment "king"',
  titles(filterMovies(SAMPLE_MOVIES, { query: 'king' })).join() === 'The Lion King',
)
check('empty query matches all', filterMovies(SAMPLE_MOVIES, { query: '' }).length === 12)
check(
  'no-match query returns empty',
  filterMovies(SAMPLE_MOVIES, { query: 'zzzz-not-a-movie' }).length === 0,
)

// ---- Genre / rating / favourites filters -----------------------------------
check('Animation has 3', filterMovies(SAMPLE_MOVIES, { genre: 'Animation' }).length === 3)
check('Crime has 2', filterMovies(SAMPLE_MOVIES, { genre: 'Crime' }).length === 2)
check('Drama has 2', filterMovies(SAMPLE_MOVIES, { genre: 'Drama' }).length === 2)
check('Sci-Fi has 2', filterMovies(SAMPLE_MOVIES, { genre: 'Sci-Fi' }).length === 2)
check('Action has 1', filterMovies(SAMPLE_MOVIES, { genre: 'Action' }).length === 1)
check(
  'genre counts add up to 12',
  getGenres(SAMPLE_MOVIES).reduce(
    (sum, genre) => sum + filterMovies(SAMPLE_MOVIES, { genre }).length,
    0,
  ) === 12,
)
check('rating 9.0 & up -> 3 movies', filterMovies(SAMPLE_MOVIES, { minRating: 9 }).length === 3)
check(
  'rating 8.8 & up -> 6 movies',
  filterMovies(SAMPLE_MOVIES, { minRating: 8.8 }).length === 6,
)
check(
  'rating 8.5 & up -> 10 movies (8.4 and 8.3 excluded)',
  filterMovies(SAMPLE_MOVIES, { minRating: 8.5 }).length === 10,
)
check(
  'combined: Animation + 8.5 & up -> Spirited Away, Lion King',
  titles(
    filterMovies(SAMPLE_MOVIES, { genre: 'Animation', minRating: 8.5 }),
  )
    .sort()
    .join('|') === 'Spirited Away|The Lion King',
)
check(
  'favourites only with [3, 6]',
  titles(
    filterMovies(SAMPLE_MOVIES, { favouritesOnly: true, favourites: [3, 6] }),
  )
    .sort()
    .join('|') === 'Inception|The Dark Knight',
)
check(
  'favourites only with none -> empty',
  filterMovies(SAMPLE_MOVIES, { favouritesOnly: true, favourites: [] }).length === 0,
)
check(
  'favourites ignored when toggle off',
  filterMovies(SAMPLE_MOVIES, { favouritesOnly: false, favourites: [3] }).length === 12,
)

// ---- Sorting ---------------------------------------------------------------
const topRated = sortMovies(SAMPLE_MOVIES, 'rating-desc')
check('top rated first is Shawshank', topRated[0].title === 'The Shawshank Redemption')
check('top rated second is Godfather', topRated[1].title === 'The Godfather')
check('top rated last is Toy Story 8.3', topRated[11].title === 'Toy Story')
check(
  'rating sort is non-increasing',
  topRated.every((m, i) => i === 0 || topRated[i - 1].rating >= m.rating),
)
check(
  'equal 8.8: newer Inception (2010) before Forrest Gump (1994)',
  titles(topRated).indexOf('Inception') < titles(topRated).indexOf('Forrest Gump'),
)
const newest = sortMovies(SAMPLE_MOVIES, 'year-desc')
check('newest first is Parasite 2019', newest[0].title === 'Parasite')
check('newest last is Godfather 1972', newest[11].title === 'The Godfather')
check(
  '1994 films in newest sort ordered by rating: Shawshank, Pulp, Gump, Lion King',
  titles(newest.filter((m) => m.year === 1994)).join('|') ===
    'The Shawshank Redemption|Pulp Fiction|Forrest Gump|The Lion King',
)
const oldest = sortMovies(SAMPLE_MOVIES, 'year-asc')
check('oldest first is Godfather 1972', oldest[0].title === 'The Godfather')
check('oldest last is Parasite 2019', oldest[11].title === 'Parasite')
const byTitleList = sortMovies(SAMPLE_MOVIES, 'title-asc')
check('title A–Z first is 3 Idiots', byTitleList[0].title === '3 Idiots')
check('title A–Z last is Toy Story', byTitleList[11].title === 'Toy Story')
const shortest = sortMovies(SAMPLE_MOVIES, 'duration-asc')
check('shortest is Toy Story 81m', shortest[0].title === 'Toy Story')
check('second shortest Lion King 88m', shortest[1].title === 'The Lion King')
check('longest is Godfather 175m', shortest[11].title === 'The Godfather')
check(
  'unknown sort falls back to top rated',
  sortMovies(SAMPLE_MOVIES, 'bogus')[0].title === 'The Shawshank Redemption',
)
check(
  'sort does not mutate the input array',
  SAMPLE_MOVIES[0].title === 'The Shawshank Redemption' &&
    SAMPLE_MOVIES[11].title === 'Toy Story',
)

// ---- Formatting / labels / stars -------------------------------------------
check('142m = 2h 22m', formatDuration(142) === '2h 22m')
check('88m = 1h 28m', formatDuration(88) === '1h 28m')
check('81m = 1h 21m', formatDuration(81) === '1h 21m')
check('120m = 2h', formatDuration(120) === '2h')
check('45m = 45m', formatDuration(45) === '45m')
check('0m = 0m', formatDuration(0) === '0m')
check('175m = 2h 55m', formatDuration(175) === '2h 55m')

check('9.3 Masterpiece', ratingLabel(9.3) === 'Masterpiece')
check('9.0 Masterpiece (boundary)', ratingLabel(9) === 'Masterpiece')
check('8.9 Excellent', ratingLabel(8.9) === 'Excellent')
check('8.5 Excellent (boundary)', ratingLabel(8.5) === 'Excellent')
check('8.4 Great', ratingLabel(8.4) === 'Great')
check('8.0 Great (boundary)', ratingLabel(8) === 'Great')
check('7.5 Good', ratingLabel(7.5) === 'Good')
check('6.0 Average', ratingLabel(6) === 'Average')

check(
  '9.3 -> 4 full + 1 half',
  JSON.stringify(starsForRating(9.3)) ===
    JSON.stringify(['full', 'full', 'full', 'full', 'half']),
)
check(
  '8.3 -> 4 full + 1 empty',
  JSON.stringify(starsForRating(8.3)) ===
    JSON.stringify(['full', 'full', 'full', 'full', 'empty']),
)
check(
  '10 -> 5 full',
  JSON.stringify(starsForRating(10)) ===
    JSON.stringify(['full', 'full', 'full', 'full', 'full']),
)
check(
  '0 -> 5 empty',
  JSON.stringify(starsForRating(0)) ===
    JSON.stringify(['empty', 'empty', 'empty', 'empty', 'empty']),
)
check('stars always length 5', [0, 2.4, 5, 7.7, 9.9, 10, 99, -3].every(
  (r) => starsForRating(r).length === 5,
))

// ---- Favourites ------------------------------------------------------------
check('toggle adds', JSON.stringify(toggleFavourite([], 3)) === '[3]')
check('toggle removes', JSON.stringify(toggleFavourite([3, 6], 3)) === '[6]')
check(
  'toggle does not mutate input',
  (() => {
    const before = [3]
    toggleFavourite(before, 6)
    return before.length === 1
  })(),
)
check(
  'sanitise keeps valid ids only',
  JSON.stringify(sanitiseFavourites([1, 99, 'x', 12], SAMPLE_MOVIES)) === '[1,12]',
)
check(
  'sanitise drops duplicates',
  JSON.stringify(sanitiseFavourites([3, 3, 3], SAMPLE_MOVIES)) === '[3]',
)
check('sanitise non-array -> []', sanitiseFavourites('nope', SAMPLE_MOVIES).length === 0)
check('sanitise null -> []', sanitiseFavourites(null, SAMPLE_MOVIES).length === 0)

console.log(`\n${passed} passed, ${failed} failed`)
if (failed > 0) process.exit(1)
