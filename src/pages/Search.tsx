import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import MovieGrid from '../components/MovieGrid'
import type { Movie } from '../types/movie'
import { searchMovies } from '../services/tmdb'

export default function Search() {
  const [params] = useSearchParams()
  const query = params.get('q') ?? ''
  const [movies, setMovies] = useState<Movie[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!query) return
    setLoading(true)
    searchMovies(query).then(({ results }) => setMovies(results)).finally(() => setLoading(false))
  }, [query])

  return (
    <main className="mx-auto max-w-7xl px-4 py-10">
      <p className="text-sm font-bold uppercase tracking-[0.2em] text-yellow-300">Search</p>
      <h1 className="mt-2 text-4xl font-black text-white">Results for “{query}”</h1>
      <div className="mt-8">
        {loading ? <div className="py-20 text-center text-slate-500">Searching...</div> : <MovieGrid movies={movies} />}
      </div>
    </main>
  )
}