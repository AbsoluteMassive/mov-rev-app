import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBars,
  faXmark,
  faBookmark,
  faEye,
} from "@fortawesome/free-solid-svg-icons";
import { useEffect, useRef, useState } from "react";
import { searchMovies } from "../../../tmdb";
import "../nav/navbar.css";

const Navbar = ({
  children,
  logoName,
  movieSearch,
  setMovieSearch,
  getCardId,
  openDetails,
  watchlist,
  handleBookmark,
  watched,
  handleWatched,
  show,
  showSearch,
  setShowSearch,
}) => {
  const [open, setOpen] = useState(false);
  const menuButtonRef = useRef(null);

  useEffect(() => {
    if (!open && !showSearch) return;

    const handleEscape = (e) => {
      // An open dialog handles its own Escape
      if (e.key !== "Escape" || document.querySelector("dialog[open]")) return;
      if (open) menuButtonRef.current.focus();
      // The focused result is about to disappear
      else if (document.activeElement.closest(".resultC"))
        document.getElementById("search").focus();
      setShowSearch(false);
      setOpen(false);
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open, showSearch, setShowSearch]);

  const handleMenuToggle = () => {
    setOpen((prev) => !prev);
    setShowSearch(false);
  };

  const handleSearch = (e) => {
    setMovieSearch(e.target.value);
    setShowSearch(true);
    setOpen(false);
  };

  const handleResultsClick = () => {
    setShowSearch(false);
    setMovieSearch("");
  };

  const query = movieSearch.trim();
  const [search, setSearch] = useState({ query: "", movies: [], error: false });
  const searching = search.query !== query;

  useEffect(() => {
    if (query.length < 2) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const movies = await searchMovies(query, controller.signal);
        if (!controller.signal.aborted) {
          setSearch({ query, movies, error: false });
        }
      } catch (err) {
        if (controller.signal.aborted) return;
        console.error(err);
        setSearch({ query, movies: [], error: true });
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  return (
    <nav className="navC">
      <span>{logoName}</span>

      <div className="inputC">
        <input
          type="search"
          id="search"
          placeholder=" "
          value={movieSearch}
          onChange={handleSearch}
          pattern=".*\S.*"
          required
        />

        <label htmlFor="search">Search</label>

        {showSearch && query.length >= 2 && (
          <div className="resultC">
            {searching ? (
              <p>Searching...</p>
            ) : search.error ? (
              <p>Search failed.</p>
            ) : search.movies.length > 0 ? (
              search.movies.slice(0, 8).map((movie) => {
                const bookmarked = watchlist.some(
                  (savedMovie) => savedMovie.id === movie.id,
                );

                const watchedMovie = watched.some(
                  (savedMovie) => savedMovie.id === movie.id,
                );

                const cardId = getCardId(movie.id);
                const label = movie.release_date
                  ? `${movie.title} (${movie.release_date.slice(0, 4)})`
                  : movie.title;

                return (
                  <div className="result" key={movie.id}>
                    {cardId ? (
                      <a href={`#${cardId}`} onClick={handleResultsClick}>
                        {label}
                      </a>
                    ) : (
                      <button
                        className="resultTitle"
                        type="button"
                        aria-haspopup="dialog"
                        onClick={() => openDetails(movie)}
                      >
                        {label}
                      </button>
                    )}

                    {(show.bookmark || show.watched) && (
                      <div className="btnC">
                        {show.bookmark && (
                          <button
                            type="button"
                            aria-label={
                              bookmarked ? "Remove bookmark" : "Add bookmark"
                            }
                            onClick={() => handleBookmark(movie)}
                          >
                            <FontAwesomeIcon
                              className={
                                bookmarked
                                  ? "resultBookmark active"
                                  : "resultBookmark"
                              }
                              icon={faBookmark}
                            />
                          </button>
                        )}

                        {show.watched && (
                          <button
                            type="button"
                            aria-label={
                              watchedMovie
                                ? "Mark as not watched"
                                : "Mark as watched"
                            }
                            onClick={() => handleWatched(movie)}
                          >
                            <FontAwesomeIcon
                              className={
                                watchedMovie
                                  ? "resultWatched active2"
                                  : "resultWatched"
                              }
                              icon={faEye}
                            />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              <p>No movies found.</p>
            )}
          </div>
        )}
      </div>

      <div className="menuCs">
        <button
          type="button"
          ref={menuButtonRef}
          aria-expanded={open}
          className="menuC"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={handleMenuToggle}
        >
          {open ? (
            <FontAwesomeIcon icon={faXmark} />
          ) : (
            <FontAwesomeIcon icon={faBars} />
          )}
        </button>

        {open && (
          <div className="linkCs" onClick={handleMenuToggle}>
            {children}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
