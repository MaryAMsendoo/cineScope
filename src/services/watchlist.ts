import type { Movie } from '../types/movie'

const KEY = 'cinescope-watchlist'

export function getWatchlist(): Movie[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]') as Movie[]
  } catch {
    return []
  }
}

export function isInWatchlist(id: number): boolean {
  return getWatchlist().some(movie => movie.id === id)
}

export function toggleWatchlist(movie: Movie): boolean {
  const list = getWatchlist()
  const exists = list.some(item => item.id === movie.id)
  const next = exists ? list.filter(item => item.id !== movie.id) : [movie, ...list]
  localStorage.setItem(KEY, JSON.stringify(next))
  window.dispatchEvent(new Event('watchlist-changed'))
  return !exists
}