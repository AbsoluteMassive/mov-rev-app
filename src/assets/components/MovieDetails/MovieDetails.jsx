import { useEffect, useState } from "react";
import Modal from "../Modal/Modal";
import noPoster from "../../images/no-poster.svg";
import { fetchMovieDetails } from "../../../tmdb";
import "./MovieDetails.css";

const findTrailer = (videos) => {
  const youtube = videos.filter((video) => video.site === "YouTube");
  return (
    youtube.find((video) => video.type === "Trailer" && video.official) ||
    youtube.find((video) => video.type === "Trailer") ||
    youtube.find((video) => video.type === "Teaser")
  );
};

const MovieDetails = ({ movie, review, myRating, onClose }) => {
  const [details, setDetails] = useState(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    fetchMovieDetails(movie.id, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setDetails(data);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        console.error(err);
        setError(true);
      });

    return () => controller.abort();
  }, [movie.id, attempt]);

  const handleRetry = () => {
    setError(false);
    setAttempt((prev) => prev + 1);
  };

  const trailer = details && findTrailer(details.videos.results);
  const cast = details ? details.credits.cast.slice(0, 12) : [];
  const facts = [
    movie.release_date?.slice(0, 4),
    details?.runtime > 0 &&
      `${Math.floor(details.runtime / 60)}h ${details.runtime % 60}m`,
  ].filter(Boolean);

  return (
    <Modal label={`Details for ${movie.title}`} onClose={onClose}>
      <div className="detailsHead">
        <h2>{movie.title}</h2>
        {facts.length > 0 && <p>{facts.join(" · ")}</p>}
      </div>

      <p className="detailsOverview">
        {movie.overview || "No overview available for this movie."}
      </p>

      {(review || myRating > 0) && (
        <>
          <h3>My review</h3>
          {myRating > 0 && <p>{myRating} out of 5</p>}
          {review && <p className="detailsOverview myReview">{review}</p>}
        </>
      )}

      {error ? (
        <div className="errorC">
          <p>Unable to load trailer and cast.</p>
          <button type="button" onClick={handleRetry}>
            Try again
          </button>
        </div>
      ) : !details ? (
        <p>Loading trailer and cast...</p>
      ) : (
        <>
          <h3>Trailer</h3>
          {trailer ? (
            <iframe
              className="trailer"
              src={`https://www.youtube-nocookie.com/embed/${trailer.key}`}
              title={`${movie.title} trailer`}
              allow="encrypted-media; picture-in-picture; fullscreen"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          ) : (
            <p>No trailer available.</p>
          )}

          <h3>Cast</h3>
          {cast.length > 0 ? (
            <ul className="castGrid">
              {cast.map((person) => (
                <li key={person.credit_id}>
                  <img
                    loading="lazy"
                    src={
                      person.profile_path
                        ? `https://image.tmdb.org/t/p/w185${person.profile_path}`
                        : noPoster
                    }
                    alt=""
                  />
                  <strong>{person.name}</strong>
                  <span>{person.character}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p>No cast available.</p>
          )}
        </>
      )}
    </Modal>
  );
};

export default MovieDetails;
