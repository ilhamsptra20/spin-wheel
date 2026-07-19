"use client";

import { useEffect, useState } from "react";

export function useFullscreen() {
  // Menyimpan status fullscreen browser.
  const [isFullscreen, setIsFullscreen] =
    useState(false);

  /**
   * Sinkronkan state React dengan perubahan fullscreen
   * dari browser.
   */
  useEffect(() => {
    function handleFullscreenChange(): void {
      setIsFullscreen(
        document.fullscreenElement !== null,
      );
    }

    document.addEventListener(
      "fullscreenchange",
      handleFullscreenChange,
    );

    return () => {
      document.removeEventListener(
        "fullscreenchange",
        handleFullscreenChange,
      );
    };
  }, []);

  /**
   * Mengubah mode fullscreen atau kembali normal.
   */
  async function toggleFullscreen(): Promise<void> {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
      return;
    }

    await document.documentElement.requestFullscreen();
  }

  return {
    isFullscreen,
    toggleFullscreen,
  };
}
