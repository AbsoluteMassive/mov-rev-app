import { useLayoutEffect, useRef } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faXmark } from "@fortawesome/free-solid-svg-icons";
import "./Modal.css";

const Modal = ({ className = "", label, onClose, children }) => {
  const dialogRef = useRef(null);
  // Dragging a text selection out of the dialog must not close it
  const pressedBackdrop = useRef(false);

  // Layout effect: close() must run before React removes the dialog,
  // or the browser cannot return focus to the button that opened it.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      className={`modal ${className}`}
      ref={dialogRef}
      aria-label={label}
      onClose={(e) => {
        // StrictMode reopens the dialog before its first close event arrives
        if (!e.currentTarget.open) onClose();
      }}
      onPointerDown={(e) => {
        pressedBackdrop.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        if (pressedBackdrop.current && e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modalBody">{children}</div>
      <button
        className="closeModal"
        type="button"
        aria-label="Close"
        onClick={onClose}
      >
        <FontAwesomeIcon icon={faXmark} />
      </button>
    </dialog>
  );
};

export default Modal;
