import type { Movie } from '../types/movie'
import MovieCard from './MovieCard'

export default function MovieGrid({ movies }: { movies: Movie[] }) {
  if (!movies.length) {
    return <div className="rounded-2xl border border-dashed border-white/10 p-12 text-center text-slate-500">No movies found.</div>
  }
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {movies.map(movie => <MovieCard key={movie.id} movie={movie} />)}
    </div>
  )
}