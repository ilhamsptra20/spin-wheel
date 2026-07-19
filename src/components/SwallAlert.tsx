type SwallAlertProps = {
  isOpen: boolean;
  message: string;
  title: string;
  onClose: () => void;
};

export function SwallAlert({
  isOpen,
  message,
  title,
  onClose,
}: SwallAlertProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="swallOverlay" role="alertdialog">
      <div className="swallBox">
        <div className="swallIcon">✓</div>

        <h2>{title}</h2>

        <p>{message}</p>

        <button
          type="button"
          className="primaryButton"
          onClick={onClose}
        >
          Oke
        </button>
      </div>
    </div>
  );
}
