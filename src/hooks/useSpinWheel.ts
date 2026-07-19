"use client";

import { useEffect, useRef, useState } from "react";

import { drawWheel } from "@/lib/draw-wheel";
import {
  DEFAULT_SETTINGS,
  loadSpinWheelSettings,
  saveSpinWheelSettings,
} from "@/lib/spin-wheel-storage";
import {
  easeOutCubic,
  getRotationForWinner,
  getWinnerIndex,
  getWinnerPool,
  normalizeAngle,
  pickRandomItem,
} from "@/utils/spin-wheel";

export function useSpinWheel() {
  // Referensi untuk mengakses elemen canvas.
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Menyimpan ID requestAnimationFrame.
  const animationFrameRef = useRef<number | null>(null);

  // Menyimpan data yang sedang ditampilkan di roda.
  const [items, setItems] = useState<string[]>(
    DEFAULT_SETTINGS.items,
  );

  // Menyimpan posisi rotasi roda dalam satuan radian.
  const [rotation, setRotation] = useState(0);

  // Menandai apakah roda sedang berputar.
  const [isSpinning, setIsSpinning] = useState(false);

  // Menyimpan pesan status atau hasil spin.
  const [result, setResult] = useState(
    `${DEFAULT_SETTINGS.items.length} pilihan siap diputar.`,
  );

  // Menyimpan pemenang terakhir untuk animasi kemenangan.
  const [winner, setWinner] = useState("");

  // Menyimpan kandidat yang sedang tampil saat spin.
  const [candidate, setCandidate] = useState("");

  // Key agar animasi slide kandidat bisa diulang.
  const [candidateKey, setCandidateKey] = useState(0);

  // Menyimpan kandidat terakhir agar tidak update state setiap frame.
  const candidateRef = useRef("");

  // Menandai animasi kemenangan sedang ditampilkan.
  const [isCelebrating, setIsCelebrating] =
    useState(false);

  // Key agar animasi kemenangan bisa diulang setiap hasil baru.
  const [celebrationKey, setCelebrationKey] =
    useState(0);

  // Menyimpan alert ketika halaman spin menemukan data baru.
  const [dataChangeAlert, setDataChangeAlert] = useState({
    isOpen: false,
    message: "",
    title: "",
  });

  /**
   * Menggambar ulang roda setiap kali data
   * atau posisi rotasi berubah.
   */
  useEffect(() => {
    drawWheel(canvasRef.current, items, rotation);
  }, [items, rotation]);

  /**
   * Mengambil setting admin dari localStorage
   * ketika halaman spin dibuka.
   */
  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      const settings = loadSpinWheelSettings();

      setItems(settings.items);
      setResult(
        `${settings.items.length} pilihan siap diputar.`,
      );
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  /**
   * Membersihkan requestAnimationFrame
   * ketika komponen dilepas.
   */
  useEffect(() => {
    return () => {
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(
          animationFrameRef.current,
        );
      }

    };
  }, []);

  /**
   * Memilih pemenang berdasarkan setting admin.
   */
  function pickWinner(
    activeItems: string[],
    activeBlacklist: string[],
    activeSelectedWinner: string,
  ): string | null {
    const winnerPool = getWinnerPool(
      activeItems,
      activeBlacklist,
    );

    if (
      activeSelectedWinner &&
      winnerPool.includes(activeSelectedWinner)
    ) {
      return activeSelectedWinner;
    }

    if (winnerPool.length === 0) {
      return null;
    }

    return pickRandomItem(winnerPool);
  }

  /**
   * Menampilkan animasi meriah setelah roda berhenti.
   */
  function celebrateWinner(nextWinner: string): void {
    setWinner(nextWinner);
    candidateRef.current = "";
    setCandidate("");
    setCelebrationKey((currentKey) => currentKey + 1);
    setIsCelebrating(true);

    window.setTimeout(
      () => setIsCelebrating(false),
      4200,
    );
  }

  /**
   * Menampilkan kandidat yang sedang berada
   * tepat di bawah pointer roda.
   */
  function showPointerCandidate(
    activeItems: string[],
    currentRotation: number,
  ): void {
    const candidateIndex = getWinnerIndex(
      currentRotation,
      activeItems.length,
    );
    const nextCandidate = activeItems[candidateIndex];

    if (candidateRef.current === nextCandidate) {
      return;
    }

    candidateRef.current = nextCandidate;
    setCandidate(nextCandidate);
    setCandidateKey((currentKey) => currentKey + 1);
  }

  /**
   * Menghapus pemenang dari daftar pilihan tersimpan.
   */
  function removeWinnerFromOptions(
    activeItems: string[],
    activeBlacklist: string[],
    activeSelectedWinner: string,
    finalWinner: string,
  ): void {
    const nextItems = activeItems.filter(
      (item) => item !== finalWinner,
    );
    const nextBlacklist = activeBlacklist.filter(
      (item) => item !== finalWinner,
    );

    saveSpinWheelSettings({
      items: nextItems,
      removeWinnerAfterSpin: true,
      selectedWinner:
        activeSelectedWinner === finalWinner
          ? ""
          : activeSelectedWinner,
      blacklist: nextBlacklist,
    });

    setItems(nextItems);
  }

  /**
   * Menjalankan proses spin wheel.
   */
  function handleSpinWheel(): void {
    // Cegah spin ganda.
    if (isSpinning || isCelebrating) {
      return;
    }

    // Ambil setting terbaru tepat saat tombol SPIN ditekan.
    const latestSettings = loadSpinWheelSettings();
    const activeItems = latestSettings.items;
    const activeBlacklist = latestSettings.blacklist;
    const activeRemoveWinnerAfterSpin =
      latestSettings.removeWinnerAfterSpin;
    const activeSelectedWinner =
      latestSettings.selectedWinner;

    const currentItems = new Set(items);
    const addedItems = activeItems.filter(
      (item) => !currentItems.has(item),
    );
    const activeItemSet = new Set(activeItems);
    const removedItems = items.filter(
      (item) => !activeItemSet.has(item),
    );

    setItems(activeItems);

    if (
      addedItems.length > 0 ||
      removedItems.length > 0
    ) {
      setResult(
        `${activeItems.length} pilihan siap diputar.`,
      );
      setDataChangeAlert({
        isOpen: true,
        title: "Perubahan Data Terdeteksi",
        message: `${addedItems.length} pilihan ditambahkan, ${removedItems.length} pilihan dihapus. Klik SPIN lagi untuk mulai dengan data terbaru.`,
      });
      return;
    }

    if (activeItems.length < 2) {
      setResult("Masukkan minimal dua pilihan.");
      return;
    }

    const nextWinner = pickWinner(
      activeItems,
      activeBlacklist,
      activeSelectedWinner,
    );

    if (!nextWinner) {
      setResult(
        "Tidak ada kandidat pemenang. Cek blacklist.",
      );
      return;
    }

    // Tandai roda sedang berputar.
    setIsSpinning(true);
    setWinner("");

    // Tampilkan status proses.
    setResult("Roda sedang berputar...");

    // Simpan posisi awal roda.
    const startRotation = rotation;

    // Tampilkan kandidat awal sesuai posisi pointer roda.
    showPointerCandidate(activeItems, startRotation);

    const winnerIndex = activeItems.indexOf(nextWinner);

    // Hitung posisi akhir agar pointer tepat ke pemenang.
    const desiredFinalRotation =
      getRotationForWinner(
        winnerIndex,
        activeItems.length,
      );

    // Hitung jarak rotasi dari posisi saat ini.
    const rotationDelta = normalizeAngle(
      desiredFinalRotation -
        normalizeAngle(startRotation),
    );

    // Tentukan jumlah putaran penuh antara 6 sampai 9.
    const extraTurns =
      6 + Math.floor(Math.random() * 4);

    // Hitung total rotasi yang harus dilakukan.
    const targetRotation =
      startRotation +
      extraTurns * Math.PI * 2 +
      rotationDelta;

    // Durasi animasi selama 5 detik.
    const duration = 5000;

    // Catat waktu awal animasi.
    const startTime = performance.now();

    /**
     * Fungsi animasi yang dipanggil
     * pada setiap frame browser.
     */
    function animate(currentTime: number): void {
      // Hitung durasi yang sudah berjalan.
      const elapsed = currentTime - startTime;

      // Hitung progres antara 0 sampai 1.
      const progress = Math.min(
        elapsed / duration,
        1,
      );

      // Terapkan efek perlambatan.
      const easedProgress =
        easeOutCubic(progress);

      // Hitung posisi rotasi saat ini.
      const currentRotation =
        startRotation +
        (targetRotation - startRotation) *
          easedProgress;

      // Perbarui rotasi roda.
      setRotation(currentRotation);

      // Sinkronkan kandidat dengan item di bawah pointer.
      showPointerCandidate(
        activeItems,
        currentRotation,
      );

      // Jika animasi belum selesai, lanjutkan frame berikutnya.
      if (progress < 1) {
        animationFrameRef.current =
          requestAnimationFrame(animate);

        return;
      }

      // Normalisasi posisi akhir.
      const finalRotation =
        normalizeAngle(currentRotation);

      // Simpan rotasi akhir.
      setRotation(finalRotation);

      // Tentukan indeks pemenang berdasarkan posisi akhir.
      const finalWinnerIndex = getWinnerIndex(
        finalRotation,
        activeItems.length,
      );

      // Ambil nama pemenang.
      const finalWinner = activeItems[finalWinnerIndex];

      // Tampilkan hasil spin.
      setResult(`Hasil: ${finalWinner}`);

      showPointerCandidate(activeItems, finalRotation);

      if (activeRemoveWinnerAfterSpin) {
        removeWinnerFromOptions(
          activeItems,
          activeBlacklist,
          activeSelectedWinner,
          finalWinner,
        );
      }

      celebrateWinner(finalWinner);

      // Tandai proses spin selesai.
      setIsSpinning(false);

      // Bersihkan ID animasi.
      animationFrameRef.current = null;
    }

    // Mulai animasi spin wheel.
    animationFrameRef.current =
      requestAnimationFrame(animate);
  }

  return {
    canvasRef,
    celebrationKey,
    isSpinning,
    isCelebrating,
    candidate,
    candidateKey,
    result,
    winner,
    dataChangeAlert,
    closeDataChangeAlert: () =>
      setDataChangeAlert({
        isOpen: false,
        message: "",
        title: "",
      }),
    handleSpinWheel,
  };
}
