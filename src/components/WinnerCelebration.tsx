"use client";

import confetti from "canvas-confetti";
import { useEffect } from "react";

type WinnerCelebrationProps = {
  animationKey: number;
  isVisible: boolean;
  winner: string;
};

export function WinnerCelebration({
  animationKey,
  isVisible,
  winner,
}: WinnerCelebrationProps) {
  useEffect(() => {
    if (!isVisible) {
      return;
    }

    const endTime = Date.now() + 2400;
    const colors = [
      "#facc15",
      "#38bdf8",
      "#22c55e",
      "#f97316",
      "#ec4899",
      "#ffffff",
    ];

    /**
     * Menembakkan confetti dari dua sisi layar
     * agar animasi terasa lebih meriah.
     */
    function frame(): void {
      confetti({
        angle: 60,
        colors,
        gravity: 0.82,
        origin: { x: 0, y: 0.74 },
        particleCount: 7,
        scalar: 1.05,
        spread: 70,
        startVelocity: 46,
      });

      confetti({
        angle: 120,
        colors,
        gravity: 0.82,
        origin: { x: 1, y: 0.74 },
        particleCount: 7,
        scalar: 1.05,
        spread: 70,
        startVelocity: 46,
      });

      if (Date.now() < endTime) {
        window.requestAnimationFrame(frame);
      }
    }

    confetti({
      colors,
      origin: { y: 0.52 },
      particleCount: 130,
      scalar: 1.12,
      spread: 100,
      startVelocity: 38,
    });

    frame();
  }, [animationKey, isVisible]);

  if (!isVisible) {
    return null;
  }

  return (
    <div
      key={animationKey}
      className="celebration"
      aria-live="polite"
    >
      <div className="winnerBurst">
        <span>WINNER</span>
        <strong>{winner}</strong>
      </div>
    </div>
  );
}
