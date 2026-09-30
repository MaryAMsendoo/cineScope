export type Movie = {
  id: number
  title: string
  overview: string
  poster_path: string | null
  backdrop_path: string | null
  release_date: string
  vote_average: number
  vote_count: number
  genre_ids: number[]
}

export type Genre = { id: number; name: string }

export type MovieDetails = Movie & {
  runtime: number | null
  genres: Genre[]
  tagline?: string
}

export type CastMember = {
  id: number
  name: string
  character: string
  profile_path: string | null
}

export type Credits = { cast: CastMember[] }

export type WatchProvider = {
  provider_id: number
  provider_name: string
  logo_path: string
  display_priority: number
}

export type CountryWatchProviders = {
  link?: string
  flatrate?: WatchProvider[]
  rent?: WatchProvider[]
  buy?: WatchProvider[]
}

export type WatchProvidersResponse = {
  id: number
  results: Record<string, CountryWatchProviders>
}

export type MovieListResponse = {
  page: number
  results: Movie[]
  total_pages: number
  total_results: number
}

export type DiscoverOptions = {
  page?: number
  sort_by?: 'popularity.desc' | 'vote_average.desc' | 'release_date.desc'
  with_genres?: string
}
