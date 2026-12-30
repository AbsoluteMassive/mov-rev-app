const DEFAULT_OPTIONS = {
  bookmark: true,
  watched: true,
  review: true,
  rating: true,
  year: true,
};

export function loadSaved(key, clean) {
  const saved = localStorage.getItem(key);
  if (saved === null) return clean();

  let value;
  try {
    value = JSON.parse(saved);
  } catch (err) {
    console.error(`Saved "${key}" is damaged`, err);
  }
  const cleaned = clean(value);
  if (JSON.stringify(cleaned) !== saved) {
    localStorage.setItem(`${key}-backup`, saved);
  }
  return cleaned;
}

const isMovie = (movie) =>
  Number.isInteger(movie?.id) &&
  typeof movie.title === "string" &&
  typeof movie.vote_average === "number" &&
  typeof (movie.release_date ?? "") === "string" &&
  typeof (movie.overview ?? "") === "string";

export const cleanMovies = (value) =>
  Array.isArray(value) ? value.filter(isMovie) : [];

export const cleanOptions = (value) =>
  Object.fromEntries(
    Object.entries(DEFAULT_OPTIONS).map(([option, fallback]) => [
      option,
      typeof value?.[option] === "boolean" ? value[option] : fallback,
    ]),
  );

export const loadByPrefix = (prefix) =>
  Object.fromEntries(
    Object.entries(localStorage)
      .filter(([key]) => key.startsWith(prefix))
      .map(([key, value]) => [key.slice(prefix.length), value]),
  );
