import { COLORS } from "@/constants/spin-wheel";
import { getFontSize } from "@/utils/spin-wheel";

// Batas maksimal label agar roda tetap terbaca.
const MAX_LABELED_ITEMS = 60;

// Batas maksimal garis antar segmen agar data besar tetap bersih.
const MAX_STROKED_ITEMS = 250;

/**
 * Menggambar roda ke dalam elemen canvas.
 */
export function drawWheel(
  canvas: HTMLCanvasElement | null,
  items: string[],
  currentRotation: number,
): void {
  // Ambil elemen canvas.
  const currentCanvas = canvas;

  // Hentikan proses jika canvas belum tersedia.
  if (!currentCanvas || items.length === 0) {
    return;
  }

  // Ambil context untuk menggambar objek 2D.
  const context = currentCanvas.getContext("2d");

  // Hentikan proses jika context gagal didapatkan.
  if (!context) {
    return;
  }

  // Ukuran internal canvas.
  const size = currentCanvas.width;

  // Titik tengah canvas.
  const center = size / 2;

  // Radius roda.
  const radius = center - 18;

  // Besar sudut untuk setiap bagian roda.
  const arc = (Math.PI * 2) / items.length;

  // Tentukan apakah teks item masih layak ditampilkan.
  const shouldDrawLabels =
    items.length <= MAX_LABELED_ITEMS;

  // Tentukan apakah garis pemisah segmen masih layak ditampilkan.
  const shouldStrokeSegments =
    items.length <= MAX_STROKED_ITEMS;

  // Bersihkan canvas sebelum menggambar ulang.
  context.clearRect(0, 0, size, size);

  // Simpan konfigurasi awal context.
  context.save();

  // Pindahkan titik koordinat ke tengah canvas.
  context.translate(center, center);

  // Putar seluruh context sesuai posisi roda.
  context.rotate(currentRotation);

  // Gambar setiap item sebagai potongan lingkaran.
  items.forEach((item, index) => {
    // Tentukan sudut awal bagian roda.
    const startAngle = index * arc - Math.PI / 2;

    // Tentukan sudut akhir bagian roda.
    const endAngle = startAngle + arc;

    // Mulai membuat potongan roda.
    context.beginPath();

    // Mulai dari titik tengah roda.
    context.moveTo(0, 0);

    // Buat garis melengkung.
    context.arc(
      0,
      0,
      radius,
      startAngle,
      endAngle,
    );

    // Tutup area potongan.
    context.closePath();

    // Tentukan warna potongan roda.
    context.fillStyle = COLORS[index % COLORS.length];

    // Isi potongan roda dengan warna.
    context.fill();

    if (shouldStrokeSegments) {
      // Tentukan warna garis pembatas.
      context.strokeStyle =
        "rgba(255, 255, 255, 0.65)";

      // Tentukan ketebalan garis pembatas.
      context.lineWidth =
        items.length > MAX_LABELED_ITEMS ? 1 : 4;

      // Gambar garis pembatas.
      context.stroke();
    }

    if (shouldDrawLabels) {
      // Simpan context sebelum menggambar teks.
      context.save();

      // Putar context ke tengah bagian roda.
      context.rotate(startAngle + arc / 2);

      // Atur posisi teks dari kanan.
      context.textAlign = "right";

      // Posisikan teks secara vertikal di tengah.
      context.textBaseline = "middle";

      // Tentukan warna teks.
      context.fillStyle = "#ffffff";

      // Tentukan ukuran dan jenis font.
      context.font = `bold ${getFontSize(
        item,
        items.length,
      )}px Arial`;

      // Tambahkan bayangan agar teks lebih terbaca.
      context.shadowColor = "rgba(0, 0, 0, 0.45)";
      context.shadowBlur = 4;

      // Batasi panjang teks agar tidak keluar roda.
      const maxLength = items.length > 10 ? 15 : 22;

      // Potong teks jika melebihi batas.
      const displayedText =
        item.length > maxLength
          ? `${item.slice(0, maxLength - 1)}…`
          : item;

      // Gambar teks ke bagian roda.
      context.fillText(
        displayedText,
        radius - 36,
        0,
      );

      // Kembalikan konfigurasi sebelum menggambar teks.
      context.restore();
    }
  });

  // Kembalikan konfigurasi sebelum roda diputar.
  context.restore();

  // Buat lingkaran luar roda.
  context.beginPath();

  context.arc(
    center,
    center,
    radius,
    0,
    Math.PI * 2,
  );

  // Tentukan warna garis luar roda.
  context.strokeStyle = "#f8fafc";

  // Tentukan ketebalan garis luar roda.
  context.lineWidth = 14;

  // Gambar garis luar roda.
  context.stroke();
}
