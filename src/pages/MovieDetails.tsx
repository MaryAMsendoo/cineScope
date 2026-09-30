import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import MovieGrid from '../components/MovieGrid'
import type { Credits, Movie, MovieDetails as MovieDetailsType, WatchProvidersResponse } from '../types/movie'
import { getCredits, getMovie, getSimilar, getWatchProviders, BACKDROP_BASE, IMAGE_BASE } from '../services/tmdb'
import { isInWatchlist, toggleWatchlist } from '../services/watchlist'

const defaultCountries = ['NG', 'US', 'GB', 'CA', 'AU', 'IN', 'ZA']
const regionNames = new Intl.DisplayNames(['en'], { type: 'region' })

function countryName(code: string) {
  return regionNames.of(code) ?? code
}

const providerHomepages: Record<string, string> = {
  'apple tv': 'https://tv.apple.com/',
  'amazon prime video': 'https://www.primevideo.com/',
  'disney plus': 'https://www.disneyplus.com/',
  'disney+': 'https://www.disneyplus.com/',
  hulu: 'https://www.hulu.com/',
  max: 'https://www.max.com/',
  netflix: 'https://www.netflix.com/',
  peacock: 'https://www.peacocktv.com/',
  'paramount plus': 'https://www.paramountplus.com/',
  'prime video': 'https://www.primevideo.com/',
}

function providerUrl(name: string, regionalLink?: string) {
  return providerHomepages[name.toLowerCase()] ?? regionalLink
}

export default function MovieDetails() {
  const { id } = useParams()
  const movieId = Number(id)
  const [movie, setMovie] = useState<MovieDetailsType | null>(null)
  const [credits, setCredits] = useState<Credits | null>(null)
  const [similar, setSimilar] = useState<Movie[]>([])
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(true)
  const [providers, setProviders] = useState<WatchProvidersResponse | null>(null)
  const [providersLoading, setProvidersLoading] = useState(true)
  const [providersError, setProvidersError] = useState('')
  const [country, setCountry] = useState('NG')
  const [providerRetry, setProviderRetry] = useState(0)

  useEffect(() => {
    Promise.all([getMovie(movieId), getCredits(movieId), getSimilar(movieId)])
      .then(([m, c, s]) => {
        setMovie(m); setCredits(c); setSimilar(s.results); setSaved(isInWatchlist(m.id))
      })
      .finally(() => setLoading(false))
  }, [movieId])

  useEffect(() => {
    let active = true
    setProvidersLoading(true)
    setProvidersError('')
    getWatchProviders(movieId)
      .then((response) => { if (active) setProviders(response) })
      .catch(() => { if (active) setProvidersError('Watch options could not be loaded. Please try again.') })
      .finally(() => { if (active) setProvidersLoading(false) })
    return () => { active = false }
  }, [movieId, providerRetry])

  if (loading) return <main className="mx-auto max-w-7xl px-4 py-20 text-center text-slate-500">Loading movie...</main>
  if (!movie) return <main className="mx-auto max-w-7xl px-4 py-20 text-center">Movie not found.</main>

  const backdrop = movie.backdrop_path ? `${BACKDROP_BASE}${movie.backdrop_path}` : null
  const poster = movie.poster_path ? `${IMAGE_BASE}${movie.poster_path}` : null
  const providerRegions = providers?.results ?? {}
  const countryCodes = [...new Set([...defaultCountries, ...Object.keys(providerRegions)])]
    .sort((a, b) => countryName(a).localeCompare(countryName(b)))
  const selectedProviders = providerRegions[country]
  const providerGroups = [
    { key: 'flatrate', title: 'Streaming' },
    { key: 'rent', title: 'Rent' },
    { key: 'buy', title: 'Buy' },
  ] as const

  function handleWatchlist() {
    setSaved(toggleWatchlist(movie!))
  }

  return (
    <main className="mx-auto max-w-7xl px-4 pb-16">
      <section className="relative mt-4 overflow-hidden rounded-3xl border border-white/10 bg-panel">
        {backdrop && <img src={backdrop} alt="" className="absolute inset-0 h-full w-full object-cover opacity-20" />}
        <div className="absolute inset-0 bg-gradient-to-r from-panel via-panel/90 to-transparent" />
        <div className="relative grid gap-8 p-6 sm:p-10 md:grid-cols-[220px_1fr]">
          <div className="aspect-[2/3] overflow-hidden rounded-2xl border border-white/10 bg-slate-900">
            {poster ? <img src={poster} alt={movie.title} className="h-full w-full object-cover" /> :
              <div className="flex h-full items-center justify-center text-5xl">🎬</div>}
          </div>
          <div className="self-center">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-yellow-300">Movie details</p>
            <h1 className="mt-2 text-4xl font-black text-white sm:text-5xl">{movie.title}</h1>
            <div className="mt-4 flex flex-wrap gap-2 text-sm text-slate-300">
              <span>★ {movie.vote_average.toFixed(1)}</span>
              <span>•</span>
              <span>{movie.release_date?.slice(0, 4) || 'Unknown year'}</span>
              {movie.runtime ? <><span>•</span><span>{movie.runtime} min</span></> : null}
            </div>
            <p className="mt-6 max-w-3xl leading-7 text-slate-300">{movie.overview}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {movie.genres?.map(g => <span key={g.id} className="rounded-full bg-white/5 px-3 py-1 text-xs text-slate-300">{g.name}</span>)}
            </div>
            <button onClick={handleWatchlist} className="mt-7 rounded-full bg-yellow-400 px-5 py-3 font-bold text-slate-950 hover:bg-yellow-300">
              {saved ? '✓ In Watchlist' : '+ Add to Watchlist'}
            </button>
          </div>
        </div>
      </section>

      <section className="border-b border-white/10 py-8" aria-labelledby="watch-providers-heading">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-yellow-300">Availability</p>
            <h2 id="watch-providers-heading" className="mt-1 text-2xl font-bold text-white">Where to Watch</h2>
          </div>
          <label className="flex items-center gap-3 text-sm text-slate-300">
            <span>Country</span>
            <select
              value={country}
              onChange={event => setCountry(event.target.value)}
              className="rounded-lg border border-white/10 bg-panel px-3 py-2 text-white outline-none focus:border-yellow-300"
              aria-label="Select country or region"
            >
              {countryCodes.map(code => <option key={code} value={code}>{countryName(code)}</option>)}
            </select>
          </label>
        </div>

        {providersLoading ? (
          <p className="py-6 text-sm text-slate-400" role="status">Loading watch options...</p>
        ) : providersError ? (
          <div className="flex flex-wrap items-center gap-3 py-4" role="alert">
            <p className="text-sm text-rose-300">{providersError}</p>
            <button
              type="button"
              onClick={() => setProviderRetry(value => value + 1)}
              className="rounded-md border border-white/15 px-3 py-2 text-sm font-semibold text-white hover:bg-white/5"
            >
              Retry
            </button>
          </div>
        ) : !selectedProviders || !providerGroups.some(({ key }) => selectedProviders[key]?.length) ? (
          <p className="py-4 text-sm text-slate-400">No streaming, rental, or purchase options are listed for {countryName(country)}.</p>
        ) : (
          <div className="space-y-6">
            {providerGroups.map(({ key, title }) => {
              const items = selectedProviders[key] ?? []
              if (!items.length) return null
              return (
                <div key={key}>
                  <h3 className="mb-3 text-sm font-semibold text-slate-300">{title}</h3>
                  <ul className="flex flex-wrap gap-3">
                    {items.map(provider => (
                      <li key={provider.provider_id}>
                        {providerUrl(provider.provider_name, selectedProviders.link) ? (
                          <a
                            href={providerUrl(provider.provider_name, selectedProviders.link)}
                            target="_blank"
                            rel="noreferrer"
                            title={`Open ${provider.provider_name}`}
                            className="group block rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-yellow-300"
                          >
                            <span className="flex w-36 items-center gap-3 rounded-lg border border-white/10 bg-panel p-3 transition-colors group-hover:border-yellow-300/50 group-hover:bg-white/5">
                              <img
                                src={`https://image.tmdb.org/t/p/w92${provider.logo_path}`}
                                alt=""
                                className="h-10 w-10 shrink-0 rounded-md"
                                loading="lazy"
                              />
                              <span className="text-sm font-medium text-white">{provider.provider_name}</span>
                            </span>
                          </a>
                        ) : (
                          <div className="flex w-36 items-center gap-3 rounded-lg border border-white/10 bg-panel p-3">
                            <img
                              src={`https://image.tmdb.org/t/p/w92${provider.logo_path}`}
                              alt=""
                              className="h-10 w-10 shrink-0 rounded-md"
                              loading="lazy"
                            />
                            <span className="text-sm font-medium text-white">{provider.provider_name}</span>
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )
            })}
          </div>
        )}
      </section>

      <section className="py-10">
        <h2 className="mb-5 text-2xl font-bold text-white">Cast</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {credits?.cast.slice(0, 8).map(person => (
            <div key={person.id} className="rounded-2xl border border-white/10 bg-panel p-4">
              <div className="flex aspect-square items-center justify-center rounded-xl bg-slate-900 text-3xl">👤</div>
              <p className="mt-3 font-semibold text-white">{person.name}</p>
              <p className="text-sm text-slate-500">{person.character}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-white">Similar movies</h2>
          <Link to="/discover" className="text-sm font-semibold text-yellow-300">Explore all</Link>
        </div>
        <MovieGrid movies={similar} />
      </section>
    </main>
  )
}