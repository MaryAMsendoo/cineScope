import type { Credits, DiscoverOptions, Movie, MovieDetails, MovieListResponse, WatchProvidersResponse } from '../types/movie'

const API_KEY = import.meta.env.VITE_TMDB_API_KEY ?? ''
const ACCESS_TOKEN = import.meta.env.VITE_TMDB_ACCESS_TOKEN ?? ''
const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

const BASE_URL = 'https://api.themoviedb.org/3'
export const IMAGE_BASE = 'https://image.tmdb.org/t/p/w500'
export const BACKDROP_BASE = 'https://image.tmdb.org/t/p/w1280'

const genreNames: Record<number, string> = {
  12: 'Adventure', 14: 'Fantasy', 16: 'Animation', 18: 'Drama', 27: 'Horror',
  28: 'Action', 35: 'Comedy', 36: 'History', 37: 'Western', 53: 'Thriller',
  80: 'Crime', 99: 'Documentary', 878: 'Science Fiction', 9648: 'Mystery',
  10402: 'Music', 10749: 'Romance', 10751: 'Family', 10752: 'War', 10770: 'TV Movie',
}

export function getGenreName(id: number) {
  return genreNames[id] ?? 'Movie'
}

const mockMovies: Movie[] = [
  { id: 1, title: 'Midnight Protocol', overview: 'A cybersecurity analyst races across a city to stop a mysterious digital countdown.', poster_path: null, backdrop_path: null, release_date: '2025-03-14', vote_average: 8.1, vote_count: 1200, genre_ids: [28, 53] },
  { id: 2, title: 'Beyond the Blue', overview: 'A young explorer joins an ambitious ocean expedition that uncovers something unexpected.', poster_path: null, backdrop_path: null, release_date: '2024-08-22', vote_average: 7.8, vote_count: 980, genre_ids: [12, 18] },
  { id: 3, title: 'The Last Signal', overview: 'A radio engineer receives a signal that appears to have been sent years in the future.', poster_path: null, backdrop_path: null, release_date: '2023-11-03', vote_average: 8.4, vote_count: 2100, genre_ids: [878, 9648] },
  { id: 4, title: 'Paper Planets', overview: 'Two friends build a homemade observatory and discover a new reason to look up.', poster_path: null, backdrop_path: null, release_date: '2022-05-19', vote_average: 7.6, vote_count: 740, genre_ids: [18, 35] },
]

const mockDetails: MovieDetails = { ...mockMovies[0], runtime: 118, genres: [{ id: 28, name: 'Action' }, { id: 53, name: 'Thriller' }], tagline: 'Every second counts.' }
const mockCredits: Credits = { cast: [
  { id: 1, name: 'Alex Morgan', character: 'Jordan Vale', profile_path: null },
  { id: 2, name: 'Sam Carter', character: 'Maya Chen', profile_path: null },
  { id: 3, name: 'Taylor Brooks', character: 'Eli Ross', profile_path: null },
]}

const mockResponse = (results: Movie[], page = 1): MovieListResponse => ({ page, results, total_pages: 1, total_results: results.length })

async function request<T>(path: string, params: Record<string, string | number | undefined> = {}) {
  const searchParams = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') searchParams.set(key, String(value))
  })

  const headers: HeadersInit = { accept: 'application/json' }
  if (ACCESS_TOKEN) headers.Authorization = `Bearer ${ACCESS_TOKEN}`
  else if (API_KEY) searchParams.set('api_key', API_KEY)
  else throw new Error('Missing TMDB credentials. Add VITE_TMDB_ACCESS_TOKEN or VITE_TMDB_API_KEY to .env.local.')

  const response = await fetch(`${BASE_URL}${path}?${searchParams.toString()}`, { headers })
  if (!response.ok) throw new Error(`TMDB request failed (${response.status}). Check your credentials and API settings.`)
  return response.json() as Promise<T>
}

export function isMockMode() { return USE_MOCK || (!API_KEY && !ACCESS_TOKEN) }

export async function getTrending(page = 1) {
  if (isMockMode()) return mockResponse(mockMovies, page)
  return request<MovieListResponse>('/trending/movie/week', { language: 'en-US', page })
}

export async function getPopular(page = 1) {
  if (isMockMode()) return mockResponse(mockMovies, page)
  return request<MovieListResponse>('/movie/popular', { language: 'en-US', page })
}

export async function getTopRated(page = 1) {
  if (isMockMode()) return mockResponse([...mockMovies].sort((a, b) => b.vote_average - a.vote_average), page)
  return request<MovieListResponse>('/movie/top_rated', { language: 'en-US', page })
}

export async function searchMovies(query: string, page = 1) {
  if (isMockMode()) {
    const q = query.toLowerCase().trim()
    return mockResponse(mockMovies.filter((movie) => movie.title.toLowerCase().includes(q)), page)
  }
  return request<MovieListResponse>('/search/movie', { language: 'en-US', query, page, include_adult: 'false' })
}

export async function discoverMovies(options: DiscoverOptions = {}) {
  if (isMockMode()) {
    let results = [...mockMovies]
    if (options.with_genres) {
      const wanted = String(options.with_genres).split(',').map(Number)
      results = results.filter((movie) => wanted.some((genre) => movie.genre_ids.includes(genre)))
    }
    if (options.sort_by === 'vote_average.desc') results.sort((a, b) => b.vote_average - a.vote_average)
    if (options.sort_by === 'release_date.desc') results.sort((a, b) => b.release_date.localeCompare(a.release_date))
    return mockResponse(results, options.page ?? 1)
  }
  return request<MovieListResponse>('/discover/movie', {
    language: 'en-US', include_adult: 'false', include_video: 'false',
    page: options.page ?? 1, sort_by: options.sort_by ?? 'popularity.desc', with_genres: options.with_genres,
  })
}

export async function getMovie(id: number) {
  if (isMockMode()) return { ...mockDetails, id }
  return request<MovieDetails>(`/movie/${id}`, { language: 'en-US' })
}

export async function getCredits(id: number) {
  if (isMockMode()) return mockCredits
  return request<Credits>(`/movie/${id}/credits`, { language: 'en-US' })
}

export async function getSimilar(id: number, page = 1) {
  if (isMockMode()) return mockResponse(mockMovies.filter((movie) => movie.id !== id), page)
  return request<MovieListResponse>(`/movie/${id}/similar`, { language: 'en-US', page })
}

export async function getWatchProviders(id: number) {
  if (isMockMode()) return { id, results: {} }
  return request<WatchProvidersResponse>(`/movie/${id}/watch/providers`)
}
