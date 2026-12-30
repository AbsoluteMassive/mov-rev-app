import { useLayoutEffect, useRef } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faXmark } from "@fortawesome/free-solid-svg-icons";
import "./Modal.css";

const Modal = ({ className = "", label, onClose, children }) => {
  const dialogRef = useRef(null);
  const pressedBackdrop = useRef(false);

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
