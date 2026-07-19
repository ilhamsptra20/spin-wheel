type CandidateTickerProps = {
  candidate: string;
  candidateKey: number;
  isCelebrating?: boolean;
  isSpinning: boolean;
};

export function CandidateTicker({
  candidate,
  candidateKey,
  isCelebrating = false,
  isSpinning,
}: CandidateTickerProps) {
  if (!candidate || isCelebrating) {
    return null;
  }

  return (
    <div
      className={
        isSpinning
          ? "candidateTicker candidateTickerActive"
          : "candidateTicker"
      }
      aria-live="polite"
    >
      <span>Orang Yang Beruntung</span>
      <strong key={candidateKey}>{candidate}</strong>
    </div>
  );
}
