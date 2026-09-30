import { useEffect, useState } from 'react'
import MovieGrid from '../components/MovieGrid'
import type { Movie } from '../types/movie'
import { getWatchlist } from '../services/watchlist'

export default function Watchlist() {
  const [movies, setMovies] = useState<Movie[]>(getWatchlist())

  useEffect(() => {
    const refresh = () => setMovies(getWatchlist())
    window.addEventListener('watchlist-changed', refresh)
    return () => window.removeEventListener('watchlist-changed', refresh)
  }, [])

  return (
    <main className="mx-auto max-w-7xl px-4 py-10">
      <p className="text-sm font-bold uppercase tracking-[0.2em] text-yellow-300">Your list</p>
      <h1 className="mt-2 text-4xl font-black text-white">Watch Later</h1>
      <p className="mt-3 text-slate-500">Movies saved in this browser. CineScope does not stream the movies.</p>
      <div className="mt-8">
        <MovieGrid movies={movies} />
      </div>
    </main>
  )
}