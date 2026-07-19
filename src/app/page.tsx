"use client";

import { FullscreenButton } from "@/components/FullscreenButton";
import { SwallAlert } from "@/components/SwallAlert";
import { WheelSection } from "@/components/WheelSection";
import { WinnerCelebration } from "@/components/WinnerCelebration";
import { useFullscreen } from "@/hooks/useFullscreen";
import { useSpinWheel } from "@/hooks/useSpinWheel";

export default function HomePage() {
  const {
    canvasRef,
    celebrationKey,
    isSpinning,
    isCelebrating,
    candidate,
    candidateKey,
    result,
    winner,
    dataChangeAlert,
    closeDataChangeAlert,
    handleSpinWheel,
  } = useSpinWheel();
  const { isFullscreen, toggleFullscreen } =
    useFullscreen();

  return (
    <main className="homePage">
      <FullscreenButton
        isFullscreen={isFullscreen}
        onToggleFullscreen={toggleFullscreen}
      />

      <WheelSection
        canvasRef={canvasRef}
        compact
        candidate={candidate}
        candidateKey={candidateKey}
        isCelebrating={isCelebrating}
        isSpinning={isSpinning}
        result={result}
        onSpinWheel={handleSpinWheel}
      />

      <WinnerCelebration
        animationKey={celebrationKey}
        isVisible={isCelebrating}
        winner={winner}
      />

      <SwallAlert
        isOpen={dataChangeAlert.isOpen}
        title={dataChangeAlert.title}
        message={dataChangeAlert.message}
        onClose={closeDataChangeAlert}
      />
    </main>
  );
}
