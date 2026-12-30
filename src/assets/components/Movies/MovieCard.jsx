import "./MovieCard.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faStar,
  faBookmark,
  faEye,
  faPen,
} from "@fortawesome/free-solid-svg-icons";
import { useState } from "react";
import Modal from "../Modal/Modal";
import noPoster from "../../images/no-poster.svg";

const MovieCard = ({
  cardId,
  movie,
  watchlist,
  handleBookmark,
  watched,
  handleWatched,
  review = "",
  handleSaveReview,
  handleDeleteReview,
  myRating,
  handleRate,
  openDetails,
  show,
}) => {
  const bookmarked = watchlist.some((savedMovie) => savedMovie.id === movie.id);

  const watchedMovie = watched.some((savedMovie) => savedMovie.id === movie.id);

  const [showReview, setShowReview] = useState(false);
  // null = not editing, so the card shows the shared saved review.
  // base is the review it started from: if another copy of this card saves
  // a newer one, the old draft no longer applies.
  const [draft, setDraft] = useState(null);
  const [posterFailed, setPosterFailed] = useState(false);

  const hasReview = review !== "";
  const draftText = draft?.base === review ? draft.text : null;
  const isEditing = !hasReview || draftText !== null;
  const myReview = draftText ?? review;
  const reviewText = myReview.trim();

  const handleReviewButton = () => {
    if (!isEditing) {
      setDraft({ base: review, text: review });
      return;
    }

    if (!reviewText) return;

    handleSaveReview(movie.id, reviewText);
    setDraft(null);
  };

  const handleDeleteButton = () => {
    const confirmed = window.confirm(
      `Are you sure you want to delete your review and rating for "${movie.title}"?`,
    );

    if (!confirmed) return;

    handleDeleteReview(movie.id);
    setDraft(null);
  };

  return (
    <div className="container" id={cardId}>
      <div className="imageC">
        <img
          loading="lazy"
          src={
            movie.poster_path && !posterFailed
              ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
              : noPoster
          }
          alt={movie.title}
          onError={() => setPosterFailed(true)}
        />

        <div className="buttons">
          {show.bookmark && (
            <button
              className="bookmarkButton"
              type="button"
              aria-label={
                bookmarked ? "Remove from watchlist" : "Add to watchlist"
              }
              onClick={() => handleBookmark(movie)}
            >
              <FontAwesomeIcon
                className={bookmarked ? "bookmark active" : "bookmark"}
                icon={faBookmark}
              />
            </button>
          )}

          {show.watched && (
            <button
              className="watchedButton"
              type="button"
              aria-label={
                watchedMovie ? "Mark as not watched" : "Mark as watched"
              }
              onClick={() => handleWatched(movie)}
            >
              <FontAwesomeIcon
                className={watchedMovie ? "eye active2" : "eye"}
                icon={faEye}
              />
            </button>
          )}

          {show.review && (
            <button
              className="reviewButton"
              type="button"
              aria-label="Write a review"
              aria-haspopup="dialog"
              onClick={() => setShowReview(true)}
            >
              <FontAwesomeIcon
                className={hasReview || myRating ? "pen active2" : "pen"}
                icon={faPen}
              />
            </button>
          )}
        </div>

        {show.rating && (
          <div className="rating">
            <span>
              <FontAwesomeIcon icon={faStar} className="star" />
            </span>
            <span>{movie.vote_average.toFixed(1)}</span>
          </div>
        )}

        {show.overview && (
          <div className="card-overview">
            {!movie.overview
              ? "No overview available for this movie."
              : (movie.overview.length > 180
                  ? movie.overview.slice(0, 180) + "..."
                  : movie.overview) +
                "\n\nClick title for more."}
          </div>
        )}
      </div>

      <div className="card-info">
        <h2>
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={() => openDetails(movie)}
          >
            {movie.title.replace(":", "\n")}
          </button>
        </h2>

        {show.year && movie.release_date && (
          <span>{movie.release_date.slice(0, 4)}</span>
        )}
      </div>

      {showReview && show.review && (
        <Modal
          className="reviewPanel"
          label={`My review for ${movie.title}`}
          onClose={() => setShowReview(false)}
        >
          <div className="reviewHead">
            <h2>My review for {movie.title.replace(":", "\n")}</h2>

            <div className="stars" role="group" aria-label="My rating">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  className={value <= myRating ? "on" : ""}
                  type="button"
                  aria-label={`Rate ${value} out of 5`}
                  aria-pressed={value === myRating}
                  onClick={() =>
                    handleRate(movie.id, value === myRating ? 0 : value)
                  }
                >
                  <FontAwesomeIcon icon={faStar} />
                </button>
              ))}
            </div>
          </div>

          <textarea
            value={myReview}
            onChange={(e) => setDraft({ base: review, text: e.target.value })}
            placeholder="Write your review..."
            disabled={!isEditing}
          />

          <div className="reviewActions">
            <button
              className="left"
              type="button"
              onClick={handleReviewButton}
              disabled={isEditing && !reviewText}
            >
              {hasReview
                ? isEditing
                  ? "Save Changes"
                  : "Edit Review"
                : "Save Review"}
            </button>

            <button
              className="right"
              type="button"
              onClick={handleDeleteButton}
              disabled={!hasReview && !myRating}
            >
              Delete
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default MovieCard;
