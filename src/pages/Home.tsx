import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import MovieGrid from '../components/MovieGrid'
import Section from '../components/Section'
import type { Movie } from '../types/movie'
import { getPopular, getTrending, isMockMode } from '../services/tmdb'

export default function Home() {
  const [trending, setTrending] = useState<Movie[]>([])
  const [popular, setPopular] = useState<Movie[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([getTrending(), getPopular()])
      .then(([a, b]) => { setTrending(a.results); setPopular(b.results) })
      .finally(() => setLoading(false))
  }, [])

  return (
    <main className="mx-auto max-w-7xl px-4">
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-yellow-500/20 via-panel to-panel px-6 py-16 sm:px-10 lg:px-16">
        <div className="relative max-w-2xl">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.25em] text-yellow-300">Movie discovery</p>
          <h1 className="text-4xl font-black tracking-tight text-white sm:text-6xl">Find your next movie.</h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-slate-300">
            Search, explore, learn about movies and keep a personal list of what you want to watch later.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/discover" className="rounded-full bg-yellow-400 px-5 py-3 font-bold text-slate-950 hover:bg-yellow-300">Explore movies</Link>
            <Link to="/watchlist" className="rounded-full border border-white/15 px-5 py-3 font-semibold text-white hover:bg-white/5">My watchlist</Link>
          </div>
          {isMockMode() && (
            <p className="mt-6 text-xs text-slate-500">Demo mode: built-in sample data is being used. Add a TMDB key later for live movies.</p>
          )}
        </div>
      </section>

      {loading ? (
        <div className="py-20 text-center text-slate-500">Loading movies...</div>
      ) : (
        <>
          <Section title="Trending this week"><MovieGrid movies={trending} /></Section>
          <Section title="Popular movies"><MovieGrid movies={popular} /></Section>
        </>
      )}
    </main>
  )
}