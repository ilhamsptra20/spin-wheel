import type { RefObject } from "react";

import { CandidateTicker } from "@/components/CandidateTicker";

type WheelSectionProps = {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  candidate?: string;
  candidateKey?: number;
  isCelebrating?: boolean;
  isSpinning: boolean;
  result: string;
  onSpinWheel: () => void;
  compact?: boolean;
};

export function WheelSection({
  canvasRef,
  candidate = "",
  candidateKey = 0,
  isCelebrating = false,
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

        <CandidateTicker
          candidate={candidate}
          candidateKey={candidateKey}
          isCelebrating={isCelebrating}
          isSpinning={isSpinning}
        />

        {/* Tombol untuk memulai spin. */}
        <button
          type="button"
          className="spinButton"
          disabled={isSpinning || isCelebrating}
          onClick={onSpinWheel}
        >
          {isSpinning || isCelebrating ? "..." : "SPIN"}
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
