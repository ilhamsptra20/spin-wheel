// Memastikan sudut selalu berada antara 0 sampai 2π.
export function normalizeAngle(angle: number): number {
  const fullCircle = Math.PI * 2;

  return ((angle % fullCircle) + fullCircle) % fullCircle;
}

// Membuat animasi cepat di awal dan melambat di akhir.
export function easeOutCubic(progress: number): number {
  return 1 - Math.pow(1 - progress, 3);
}

// Menentukan ukuran font berdasarkan jumlah data.
export function getFontSize(
  text: string,
  totalItems: number,
): number {
  let fontSize = 28;

  if (totalItems > 6) {
    fontSize = 23;
  }

  if (totalItems > 10) {
    fontSize = 18;
  }

  // Kecilkan font jika teks cukup panjang.
  if (text.length > 18) {
    fontSize -= 3;
  }

  return Math.max(fontSize, 13);
}

/**
 * Mengubah isi textarea menjadi array.
 */
export function parseItems(inputValue: string): string[] {
  return inputValue
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

/**
 * Mengacak urutan item menggunakan
 * algoritma Fisher-Yates.
 */
export function shuffleItems(items: string[]): string[] {
  const shuffledItems = [...items];

  // Mulai pengacakan dari item paling belakang.
  for (
    let index = shuffledItems.length - 1;
    index > 0;
    index -= 1
  ) {
    // Pilih indeks acak.
    const randomIndex = Math.floor(
      Math.random() * (index + 1),
    );

    // Tukar posisi kedua item.
    [
      shuffledItems[index],
      shuffledItems[randomIndex],
    ] = [
      shuffledItems[randomIndex],
      shuffledItems[index],
    ];
  }

  return shuffledItems;
}

/**
 * Menentukan pemenang berdasarkan
 * posisi akhir roda.
 */
export function getWinnerIndex(
  finalRotation: number,
  totalItems: number,
): number {
  // Besar sudut setiap item.
  const arc = (Math.PI * 2) / totalItems;

  // Normalisasi rotasi terakhir.
  const normalizedRotation =
    normalizeAngle(finalRotation);

  // Pointer berada di atas sehingga arah rotasi dibalik.
  const pointerAngle = normalizeAngle(
    -normalizedRotation,
  );

  // Tentukan indeks potongan yang berada pada pointer.
  return Math.floor(pointerAngle / arc) % totalItems;
}

// Menghitung rotasi akhir agar pointer berhenti di tengah item target.
export function getRotationForWinner(
  winnerIndex: number,
  totalItems: number,
): number {
  const arc = (Math.PI * 2) / totalItems;

  return normalizeAngle(
    -(winnerIndex * arc + arc / 2),
  );
}

// Menentukan kandidat pemenang dari whitelist dan blacklist.
export function getWinnerPool(
  items: string[],
  whitelist: string[],
  blacklist: string[],
): string[] {
  const blockedItems = new Set(blacklist);
  const allowedByBlacklist = items.filter(
    (item) => !blockedItems.has(item),
  );

  if (whitelist.length === 0) {
    return allowedByBlacklist;
  }

  const allowedItems = new Set(allowedByBlacklist);

  return whitelist.filter((item) => allowedItems.has(item));
}

// Mengambil satu item acak dari daftar kandidat.
export function pickRandomItem(items: string[]): string {
  return items[
    Math.floor(Math.random() * items.length)
  ];
}
