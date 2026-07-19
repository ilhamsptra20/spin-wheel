type FullscreenButtonProps = {
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
};

export function FullscreenButton({
  isFullscreen,
  onToggleFullscreen,
}: FullscreenButtonProps) {
  return (
    <button
      type="button"
      className="fullscreenButton"
      onClick={onToggleFullscreen}
    >
      {isFullscreen ? "Normal Screen" : "Fullscreen"}
    </button>
  );
}
