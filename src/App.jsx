import "./App.css";
import Footer from "./assets/components/Footer/Footer";
import Navbar from "./assets/components/nav/Navbar";
import Movies from "./assets/components/Movies/Movies";
import { useState, useEffect } from "react";
import CardView from "./assets/components/CardView/CardView";
import MovieDetails from "./assets/components/MovieDetails/MovieDetails";
import { fetchMovies } from "./tmdb";

const REVIEW_PREFIX = "movie-review-";
const RATING_PREFIX = "movie-rating-";
const DEFAULT_OPTIONS = {
  bookmark: true,
  watched: true,
  review: true,
  overview: true,
  rating: true,
  year: true,
};

// Reads JSON from localStorage; clean() must return a usable value for any
// input. If that changed the saved data, the original is kept as a backup.
function loadSaved(key, clean) {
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

const cleanMovies = (value) =>
  Array.isArray(value) ? value.filter(isMovie) : [];

const cleanOptions = (value) =>
  Object.fromEntries(
    Object.entries(DEFAULT_OPTIONS).map(([option, fallback]) => [
      option,
      typeof value?.[option] === "boolean" ? value[option] : fallback,
    ]),
  );

const loadByPrefix = (prefix) =>
  Object.fromEntries(
    Object.entries(localStorage)
      .filter(([key]) => key.startsWith(prefix))
      .map(([key, value]) => [key.slice(prefix.length), value]),
  );

function App() {
  const [movieSearch, setMovieSearch] = useState("");
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState(false);
  const [movies, setMovies] = useState({
    popular: [],
    top_rated: [],
    upcoming: [],
  });
  useEffect(() => {
    getMovies();
  }, []);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  async function getMovies() {
    setFetching(true);
    setError(false);

    try {
      const [popular, top_rated, upcoming] = await Promise.all([
        fetchMovies("/movie/popular"),
        fetchMovies("/movie/top_rated"),
        fetchMovies("/movie/upcoming"),
      ]);
      setMovies({ popular, top_rated, upcoming });
      setFetching(false);
    } catch (err) {
      console.error(err);
      setFetching(false);
      setError(true);
    }
  }

  const [watchlist, setWatchlist] = useState(() =>
    loadSaved("watchlist", cleanMovies),
  );
  useEffect(() => {
    localStorage.setItem("watchlist", JSON.stringify(watchlist));
  }, [watchlist]);
  const handleBookmark = (movie) => {
    setWatchlist((prev) => {
      const bookmarked = prev.some((savedMovie) => savedMovie.id === movie.id);
      if (bookmarked) {
        return prev.filter((savedMovie) => savedMovie.id !== movie.id);
      }
      return [...prev, movie];
    });
    setWatched((prev) =>
      prev.filter((savedMovie) => savedMovie.id !== movie.id),
    );
  };
  const [watched, setWatched] = useState(() =>
    loadSaved("watched", cleanMovies),
  );
  useEffect(() => {
    localStorage.setItem("watched", JSON.stringify(watched));
  }, [watched]);
  const handleWatched = (movie) => {
    setWatched((prev) => {
      const watched = prev.some((savedMovie) => savedMovie.id === movie.id);
      if (watched) {
        return prev.filter((savedMovie) => savedMovie.id !== movie.id);
      }
      return [...prev, movie];
    });
    setWatchlist((prev) =>
      prev.filter((savedMovie) => savedMovie.id !== movie.id),
    );
  };
  const [reviews, setReviews] = useState(() => loadByPrefix(REVIEW_PREFIX));
  const [ratings, setRatings] = useState(() => loadByPrefix(RATING_PREFIX));
  const handleRate = (movieId, rating) => {
    if (rating) localStorage.setItem(RATING_PREFIX + movieId, rating);
    else localStorage.removeItem(RATING_PREFIX + movieId);
    setRatings((prev) => ({ ...prev, [movieId]: rating }));
  };
  const handleSaveReview = (movieId, text) => {
    localStorage.setItem(REVIEW_PREFIX + movieId, text);
    setReviews((prev) => ({ ...prev, [movieId]: text }));
  };
  const handleDeleteReview = (movieId) => {
    localStorage.removeItem(REVIEW_PREFIX + movieId);
    setReviews((prev) => ({ ...prev, [movieId]: undefined }));
    handleRate(movieId, 0);
  };
  const [show, setShow] = useState(() => loadSaved("options", cleanOptions));
  useEffect(() => {
    localStorage.setItem("options", JSON.stringify(show));
  }, [show]);
  const handleShowChange = (option) => {
    setShow((prev) => ({
      ...prev,
      [option]: !prev[option],
    }));
  };
  const [showSearch, setShowSearch] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState(null);

  // A movie can be in several sections; search links to its first card.
  const getCardId = (movieId) => {
    if (fetching) return null;
    const section = [
      ["Popular", movies.popular],
      ["Top_Rated", movies.top_rated],
      ["Upcoming", movies.upcoming],
      ["Watchlist", watchlist],
      ["Watched", watched],
    ].find(([, list]) => list.some((movie) => movie.id === movieId));
    return section ? `${section[0]}-${movieId}` : null;
  };

  return (
    <>
      <Navbar
        logoName={"Movie Review"}
        movieSearch={movieSearch}
        setMovieSearch={setMovieSearch}
        getCardId={getCardId}
        openDetails={setSelectedMovie}
        watchlist={watchlist}
        handleBookmark={handleBookmark}
        watched={watched}
        handleWatched={handleWatched}
        show={show}
        showSearch={showSearch}
        setShowSearch={setShowSearch}
      >
        <a href="#Popular">Popular</a>
        <a href="#Top_Rated">Top Rated</a>
        <a href="#Upcoming">Upcoming</a>
        <a href="#Watchlist">Watchlist</a>
        <a href="#Watched">Watched</a>
        <a href="#movieCardSettings">Settings</a>
      </Navbar>
      <main
        className="mainC"
        onClick={() => {
          setShowSearch(false);
        }}
      >
        {fetching && <p style={{ textAlign: "center" }}>Loading movies...</p>}
        {error && (
          <div className="errorC">
            <p>Unable to load movies.</p>
            <button onClick={getMovies}>Try again</button>
          </div>
        )}
        {!fetching && !error && (
          <>
            <Movies
              id="Popular"
              sectionTitle="Popular"
              movies={movies.popular}
              watchlist={watchlist}
              handleBookmark={handleBookmark}
              watched={watched}
              handleWatched={handleWatched}
              reviews={reviews}
              handleSaveReview={handleSaveReview}
              handleDeleteReview={handleDeleteReview}
              ratings={ratings}
              handleRate={handleRate}
              openDetails={setSelectedMovie}
              show={show}
            />
            <Movies
              id="Top_Rated"
              sectionTitle="Top Rated"
              movies={movies.top_rated}
              watchlist={watchlist}
              handleBookmark={handleBookmark}
              watched={watched}
              handleWatched={handleWatched}
              reviews={reviews}
              handleSaveReview={handleSaveReview}
              handleDeleteReview={handleDeleteReview}
              ratings={ratings}
              handleRate={handleRate}
              openDetails={setSelectedMovie}
              show={show}
            />
            <Movies
              id="Upcoming"
              sectionTitle="Upcoming"
              movies={movies.upcoming}
              watchlist={watchlist}
              handleBookmark={handleBookmark}
              watched={watched}
              handleWatched={handleWatched}
              reviews={reviews}
              handleSaveReview={handleSaveReview}
              handleDeleteReview={handleDeleteReview}
              ratings={ratings}
              handleRate={handleRate}
              openDetails={setSelectedMovie}
              show={show}
            />
          </>
        )}
        {!fetching && (
          <>
            <Movies
              id="Watchlist"
              sectionTitle="My Watchlist"
              movies={watchlist}
              emptyMessage="Your watchlist is empty."
              defaultSortBy="title"
              defaultSortOrder="asc"
              watchlist={watchlist}
              handleBookmark={handleBookmark}
              watched={watched}
              handleWatched={handleWatched}
              reviews={reviews}
              handleSaveReview={handleSaveReview}
              handleDeleteReview={handleDeleteReview}
              ratings={ratings}
              handleRate={handleRate}
              openDetails={setSelectedMovie}
              show={show}
            />
            <Movies
              id="Watched"
              sectionTitle="Watched"
              movies={watched}
              emptyMessage={
                <>
                  You have watched...<strong>NOTHING</strong>, really?
                </>
              }
              watchlist={watchlist}
              handleBookmark={handleBookmark}
              watched={watched}
              handleWatched={handleWatched}
              reviews={reviews}
              handleSaveReview={handleSaveReview}
              handleDeleteReview={handleDeleteReview}
              ratings={ratings}
              handleRate={handleRate}
              openDetails={setSelectedMovie}
              show={show}
            />
            <CardView
              show={show}
              handleShowChange={handleShowChange}
              setShow={setShow}
            />
          </>
        )}
      </main>
      {selectedMovie && (
        <MovieDetails
          movie={selectedMovie}
          onClose={() => setSelectedMovie(null)}
        />
      )}
      <Footer>
        <a href="#Popular">Popular</a>
        <a href="#Top_Rated">Top Rated</a>
        <a href="#Upcoming">Upcoming</a>
      </Footer>
    </>
  );
}

export default App;
