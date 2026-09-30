import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'

export default function Navbar() {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  function submit(e: FormEvent) {
    e.preventDefault()
    const value = query.trim()
    if (value) navigate(`/search?q=${encodeURIComponent(value)}`)
  }

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-ink/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-4">
        <Link to="/" className="shrink-0 text-xl font-black tracking-tight text-yellow-400">
          Cine<span className="text-white">Scope</span>
        </Link>

        <nav className="hidden gap-5 text-sm text-slate-300 md:flex">
          <Link className="hover:text-white" to="/">Home</Link>
          <Link className="hover:text-white" to="/discover">Discover</Link>
          <Link className="hover:text-white" to="/watchlist">Watchlist</Link>
        </nav>

        <form onSubmit={submit} className="ml-auto flex min-w-0 flex-1 justify-end">
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search movies..."
            className="w-full max-w-xs rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white outline-none placeholder:text-slate-500 focus:border-yellow-400/60"
          />
        </form>
      </div>
    </header>
  )
}