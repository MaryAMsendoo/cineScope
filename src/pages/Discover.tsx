import { useEffect, useState } from 'react'
import MovieGrid from '../components/MovieGrid'
import type { Movie } from '../types/movie'
import { getPopular } from '../services/tmdb'

export default function Discover() {
  const [movies, setMovies] = useState<Movie[]>([])
  const [genre, setGenre] = useState('all')
  const [sort, setSort] = useState('rating')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getPopular().then(({ results }) => setMovies(results)).finally(() => setLoading(false))
  }, [])

  const filtered = movies
    .filter(m => genre === 'all' || m.genre_ids?.includes(Number(genre)))
    .sort((a, b) => sort === 'rating'
      ? b.vote_average - a.vote_average
      : a.title.localeCompare(b.title))

  return (
    <main className="mx-auto max-w-7xl px-4 py-10">
      <div className="mb-8">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-yellow-300">Browse</p>
        <h1 className="mt-2 text-4xl font-black text-white">Discover movies</h1>
      </div>

      <div className="mb-8 flex flex-wrap gap-3">
        <select value={genre} onChange={e => setGenre(e.target.value)} className="rounded-xl border border-white/10 bg-panel px-4 py-3 text-sm text-white outline-none">
          <option value="all">All genres</option>
          <option value="28">Action</option>
          <option value="12">Adventure</option>
          <option value="35">Comedy</option>
          <option value="18">Drama</option>
          <option value="27">Horror</option>
          <option value="878">Science Fiction</option>
          <option value="9648">Mystery</option>
        </select>
        <select value={sort} onChange={e => setSort(e.target.value)} className="rounded-xl border border-white/10 bg-panel px-4 py-3 text-sm text-white outline-none">
          <option value="rating">Highest rated</option>
          <option value="title">Title A–Z</option>
        </select>
      </div>

      {loading ? <div className="py-20 text-center text-slate-500">Loading...</div> : <MovieGrid movies={filtered} />}
    </main>
  )
}