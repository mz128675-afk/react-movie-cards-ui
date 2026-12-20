import { useEffect, useMemo, useState } from 'react'
import { SAMPLE_MOVIES } from './sampleMovies.js'
import {
  RATING_OPTIONS,
  SORT_OPTIONS,
  filterMovies,
  formatDuration,
  getGenres,
  movieStats,
  ratingLabel,
  sanitiseFavourites,
  sortMovies,
  starsForRating,
  toggleFavourite,
} from './movieLogic.js'

const FAVOURITES_KEY = 'react-movie-cards-favourites'

function loadFavourites() {
  try {
    const raw = localStorage.getItem(FAVOURITES_KEY)
    if (!raw) return []
    return sanitiseFavourites(JSON.parse(raw), SAMPLE_MOVIES)
  } catch {
    return []
  }
}

function Stars({ rating }) {
  return (
    <span className="stars" aria-label={`Rated ${rating.toFixed(1)} out of 10`}>
      {starsForRating(rating).map((kind, index) => (
        <span key={index} className={`star star-${kind}`} aria-hidden="true">
          ★
        </span>
      ))}
    </span>
  )
}

function Poster({ movie, large = false }) {
  return (
    <div
      className={`poster${large ? ' poster-large' : ''}`}
      style={{
        background: `linear-gradient(150deg, hsl(${movie.hue} 65% 42%), hsl(${(movie.hue + 45) % 360} 70% 20%))`,
      }}
      aria-hidden="true"
    >
      <span className="poster-genre">{movie.genre}</span>
      <span className="poster-title">{movie.title}</span>
      <span className="poster-year">{movie.year}</span>
    </div>
  )
}

export default function App() {
  const [query, setQuery] = useState('')
  const [genre, setGenre] = useState('All')
  const [minRating, setMinRating] = useState(0)
  const [sort, setSort] = useState('rating-desc')
  const [favouritesOnly, setFavouritesOnly] = useState(false)
  const [favourites, setFavourites] = useState(loadFavourites)
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    try {
      localStorage.setItem(FAVOURITES_KEY, JSON.stringify(favourites))
    } catch {
      // Storage can be unavailable (private mode etc.) — favourites simply
      // will not persist; the page itself must keep working.
    }
  }, [favourites])

  useEffect(() => {
    if (!selected) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setSelected(null)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [selected])

  const genres = useMemo(() => getGenres(SAMPLE_MOVIES), [])
  const stats = useMemo(() => movieStats(SAMPLE_MOVIES), [])
  const visible = useMemo(
    () =>
      sortMovies(
        filterMovies(SAMPLE_MOVIES, {
          query,
          genre,
          minRating,
          favouritesOnly,
          favourites,
        }),
        sort,
      ),
    [query, genre, minRating, favouritesOnly, favourites, sort],
  )

  const filtersActive =
    query.trim() !== '' || genre !== 'All' || minRating !== 0 || favouritesOnly

  function clearFilters() {
    setQuery('')
    setGenre('All')
    setMinRating(0)
    setFavouritesOnly(false)
  }

  return (
    <div className="page">
      <header className="hero">
        <p className="eyebrow">React Movie Cards UI</p>
        <h1>Movie Cards</h1>
        <p className="hero-text">
          Browse 12 well-known movies with search, genre filters and sorting.
          This demo uses fixed sample data — no live movie API yet.
        </p>
      </header>

      <section className="stats" aria-label="Catalogue summary">
        <div className="stat-card">
          <span className="stat-value">{stats.total}</span>
          <span className="stat-label">Movies</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{stats.genres}</span>
          <span className="stat-label">Genres</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{stats.averageRating.toFixed(1)}</span>
          <span className="stat-label">Average rating</span>
        </div>
        <div className="stat-card">
          <span className="stat-value stat-value-small">
            {stats.topMovie ? stats.topMovie.title : '—'}
          </span>
          <span className="stat-label">
            Top rated{stats.topMovie ? ` · ${stats.topMovie.rating.toFixed(1)}` : ''}
          </span>
        </div>
      </section>

      <section className="controls" aria-label="Search and filters">
        <label className="search-box">
          <span className="sr-only">Search by title, director or cast</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search title, director or cast…"
          />
        </label>

        <div className="chip-row" role="group" aria-label="Filter by genre">
          {['All', ...genres].map((name) => (
            <button
              key={name}
              type="button"
              className={`chip${genre === name ? ' chip-active' : ''}`}
              aria-pressed={genre === name}
              onClick={() => setGenre(name)}
            >
              {name}
            </button>
          ))}
        </div>

        <div className="select-row">
          <label>
            Rating
            <select
              value={minRating}
              onChange={(event) => setMinRating(Number(event.target.value))}
            >
              {RATING_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label>
            Sort by
            <select value={sort} onChange={(event) => setSort(event.target.value)}>
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            className={`chip chip-fav${favouritesOnly ? ' chip-active' : ''}`}
            aria-pressed={favouritesOnly}
            onClick={() => setFavouritesOnly((value) => !value)}
          >
            ★ Favourites only ({favourites.length})
          </button>
        </div>
      </section>

      <p className="result-line" role="status">
        Showing {visible.length} of {SAMPLE_MOVIES.length} movies
        {genre !== 'All' ? ` in ${genre}` : ''}
        {query.trim() ? ` matching “${query.trim()}”` : ''}
      </p>

      {visible.length === 0 ? (
        <div className="empty-state">
          <h2>No movies found</h2>
          <p>
            {favouritesOnly && favourites.length === 0
              ? 'You have not marked any favourite yet. Tap the star on a movie card first.'
              : 'Try a different search or clear the filters to see the full catalogue.'}
          </p>
          <button type="button" className="primary-btn" onClick={clearFilters}>
            Clear filters
          </button>
        </div>
      ) : (
        <main className="grid">
          {visible.map((movie) => {
            const isFavourite = favourites.includes(movie.id)
            return (
              <article key={movie.id} className="card">
                <button
                  type="button"
                  className="card-main"
                  onClick={() => setSelected(movie)}
                  aria-label={`View details of ${movie.title}`}
                >
                  <Poster movie={movie} />
                  <span className="card-body">
                    <span className="card-title">{movie.title}</span>
                    <span className="card-meta">
                      {movie.year} · {movie.genre} · {formatDuration(movie.duration)}
                    </span>
                    <span className="card-rating">
                      <Stars rating={movie.rating} />
                      <strong>{movie.rating.toFixed(1)}</strong>
                      <span className="rating-badge">{ratingLabel(movie.rating)}</span>
                    </span>
                    <span className="card-director">Directed by {movie.director}</span>
                  </span>
                </button>
                <button
                  type="button"
                  className={`fav-btn${isFavourite ? ' fav-btn-active' : ''}`}
                  aria-pressed={isFavourite}
                  aria-label={
                    isFavourite
                      ? `Remove ${movie.title} from favourites`
                      : `Add ${movie.title} to favourites`
                  }
                  onClick={() =>
                    setFavourites((current) => toggleFavourite(current, movie.id))
                  }
                >
                  ★
                </button>
              </article>
            )
          })}
        </main>
      )}

      {filtersActive && visible.length > 0 && (
        <div className="clear-row">
          <button type="button" className="ghost-btn" onClick={clearFilters}>
            Clear filters
          </button>
        </div>
      )}

      <footer className="footer">
        Built by Mirza Zubair with React 19 + Vite. Sample catalogue only — posters
        are CSS gradients and ratings are demo values, not live data.
        Favourites are saved in your browser (localStorage).
      </footer>

      {selected && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={() => setSelected(null)}
        >
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label={`Details of ${selected.title}`}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="modal-close"
              aria-label="Close details"
              onClick={() => setSelected(null)}
            >
              ×
            </button>
            <Poster movie={selected} large />
            <div className="modal-body">
              <h2>{selected.title}</h2>
              <p className="card-meta">
                {selected.year} · {selected.genre} · {formatDuration(selected.duration)}{' '}
                · {selected.language}
              </p>
              <p className="card-rating">
                <Stars rating={selected.rating} />
                <strong>{selected.rating.toFixed(1)} / 10</strong>
                <span className="rating-badge">{ratingLabel(selected.rating)}</span>
              </p>
              <p className="overview">{selected.overview}</p>
              <dl className="detail-list">
                <div>
                  <dt>Director</dt>
                  <dd>{selected.director}</dd>
                </div>
                <div>
                  <dt>Cast</dt>
                  <dd>{selected.cast.join(', ')}</dd>
                </div>
                <div>
                  <dt>Runtime</dt>
                  <dd>
                    {selected.duration} minutes ({formatDuration(selected.duration)})
                  </dd>
                </div>
              </dl>
              <button
                type="button"
                className="primary-btn"
                aria-pressed={favourites.includes(selected.id)}
                onClick={() =>
                  setFavourites((current) => toggleFavourite(current, selected.id))
                }
              >
                {favourites.includes(selected.id)
                  ? '★ Remove from favourites'
                  : '☆ Add to favourites'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
