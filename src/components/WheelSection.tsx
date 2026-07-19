import type { RefObject } from "react";

type WheelSectionProps = {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  isSpinning: boolean;
  result: string;
  onSpinWheel: () => void;
  compact?: boolean;
};

export function WheelSection({
  canvasRef,
  isSpinning,
  result,
  onSpinWheel,
  compact = false,
}: WheelSectionProps) {
  return (
    <section
      className={
        compact
          ? "wheelSection wheelSectionCompact"
          : "wheelSection"
      }
    >
      {!compact && <h1>Spin Wheel</h1>}

      {!compact && (
        <p className="subtitle">
          Tekan tombol SPIN untuk menentukan
          pilihan secara acak.
        </p>
      )}

      <div className="wheelWrapper">
        {/* Pointer penentu pemenang. */}
        <div className="pointer" />

        {/* Canvas untuk menggambar roda. */}
        <canvas
          ref={canvasRef}
          className="wheelCanvas"
          width={700}
          height={700}
        />

        {/* Tombol untuk memulai spin. */}
        <button
          type="button"
          className="spinButton"
          disabled={isSpinning}
          onClick={onSpinWheel}
        >
          {isSpinning ? "..." : "SPIN"}
        </button>
      </div>

      {!compact && (
        <>
          {/* Informasi status dan hasil. */}
          <div className="result">{result}</div>
        </>
      )}
    </section>
  );
}
