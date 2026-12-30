const BASE_URL = "https://api.themoviedb.org/3";
const API_KEY = "9e9fd6bbd062eaa9108d092b84c115e3";

export async function fetchMovies(path, params = {}, signal) {
  const query = new URLSearchParams({ api_key: API_KEY, ...params });
  const res = await fetch(`${BASE_URL}${path}?${query}`, { signal });
  if (!res.ok) throw new Error(`Failed to fetch movies (${res.status})`);
  return (await res.json()).results;
}

export const searchMovies = (query, signal) =>
  fetchMovies("/search/movie", { query }, signal);
