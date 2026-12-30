import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import {
  cleanMovies,
  cleanOptions,
  loadByPrefix,
  loadSaved,
} from "./storage.js";

class FakeStorage {
  getItem(key) {
    return this[key] ?? null;
  }
  setItem(key, value) {
    this[key] = String(value);
  }
}

const movie = {
  id: 1,
  title: "Alien",
  vote_average: 8.2,
  release_date: "1979-05-25",
  overview: "In space",
};
const minimalMovie = { id: 2, title: "Heat", vote_average: 0 };
const defaults = {
  bookmark: true,
  watched: true,
  review: true,
  rating: true,
  year: true,
};

beforeEach(() => {
  Object.defineProperty(globalThis, "localStorage", {
    value: new FakeStorage(),
    configurable: true,
  });
});

test("keeps valid movies, drops broken ones and backs up the original", () => {
  const saved = JSON.stringify([
    movie,
    null,
    { ...movie, id: "1" },
    { ...movie, title: undefined },
    { ...movie, vote_average: "8.2" },
    { ...movie, release_date: 1979 },
    { ...movie, overview: {} },
    minimalMovie,
  ]);
  localStorage.setItem("watchlist", saved);

  assert.deepEqual(loadSaved("watchlist", cleanMovies), [movie, minimalMovie]);
  assert.equal(localStorage.getItem("watchlist-backup"), saved);
});

test("writes no backup when the data is already clean", () => {
  localStorage.setItem("watchlist", JSON.stringify([movie, minimalMovie]));

  assert.deepEqual(loadSaved("watchlist", cleanMovies), [movie, minimalMovie]);
  assert.equal(localStorage.getItem("watchlist-backup"), null);
});

test("damaged data gives a usable value and a backup", (t) => {
  t.mock.method(console, "error", () => {});
  localStorage.setItem("watchlist", "[{");
  localStorage.setItem("watched", "{}");
  localStorage.setItem("options", "{");

  assert.deepEqual(loadSaved("watchlist", cleanMovies), []);
  assert.deepEqual(loadSaved("watched", cleanMovies), []);
  assert.deepEqual(loadSaved("options", cleanOptions), defaults);
  assert.equal(localStorage.getItem("watchlist-backup"), "[{");
  assert.equal(localStorage.getItem("options-backup"), "{");
});

test("missing or invalid options fall back to defaults", () => {
  assert.deepEqual(loadSaved("options", cleanOptions), defaults);
  assert.equal(localStorage.getItem("options-backup"), null);

  localStorage.setItem("options", '{"bookmark":false,"watched":"no"}');
  assert.deepEqual(loadSaved("options", cleanOptions), {
    ...defaults,
    bookmark: false,
  });
});

test("loads only keys with the prefix", () => {
  localStorage.setItem("movie-review-1", "Great");
  localStorage.setItem("movie-rating-1", "5");

  assert.deepEqual(loadByPrefix("movie-review-"), { 1: "Great" });
});
