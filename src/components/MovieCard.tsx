import { Link } from 'react-router-dom'
import type { Movie } from '../types/movie'
import { getGenreName, IMAGE_BASE } from '../services/tmdb'

function poster(movie: Movie) {
  return movie.poster_path ? `${IMAGE_BASE}${movie.poster_path}` : null
}

export default function MovieCard({ movie }: { movie: Movie }) {
  const image = poster(movie)
  const year = movie.release_date?.slice(0, 4) || '—'

  return (
    <Link to={`/movie/${movie.id}`} className="group block">
      <div className="aspect-[2/3] overflow-hidden rounded-2xl border border-white/10 bg-panel shadow-lg">
        {image ? (
          <img src={image} alt={movie.title} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
        ) : (
          <div className="flex h-full flex-col items-center justify-center bg-gradient-to-br from-yellow-500/20 via-slate-900 to-slate-950 p-5 text-center">
            <span className="mb-3 text-4xl">🎬</span>
            <span className="font-bold text-white">{movie.title}</span>
          </div>
        )}
      </div>
      <div className="mt-3 flex items-start justify-between gap-2">
        <div>
          <h3 className="font-semibold text-white group-hover:text-yellow-300">{movie.title}</h3>
          <p className="mt-1 text-xs text-slate-500">{year} · {movie.genre_ids?.[0] ? getGenreName(movie.genre_ids[0]) : 'Movie'}</p>
        </div>
        <span className="shrink-0 rounded bg-yellow-400/10 px-2 py-1 text-xs font-bold text-yellow-300">
          ★ {movie.vote_average.toFixed(1)}
        </span>
      </div>
    </Link>
  )
}