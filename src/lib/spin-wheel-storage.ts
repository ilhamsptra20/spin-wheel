import {
  DEFAULT_ITEMS,
  SPIN_WHEEL_STORAGE_KEY,
} from "@/constants/spin-wheel";
import type { SpinWheelSettings } from "@/types/spin-wheel";

// Setting bawaan ketika browser belum punya data tersimpan.
export const DEFAULT_SETTINGS: SpinWheelSettings = {
  items: DEFAULT_ITEMS,
  selectedWinner: "",
  whitelist: [],
  blacklist: [],
};

function normalizeSettings(
  settings: Partial<SpinWheelSettings>,
): SpinWheelSettings {
  const items =
    Array.isArray(settings.items) &&
    settings.items.length >= 2
      ? settings.items.filter(Boolean)
      : DEFAULT_ITEMS;

  return {
    items,
    selectedWinner:
      typeof settings.selectedWinner === "string"
        ? settings.selectedWinner
        : "",
    whitelist: Array.isArray(settings.whitelist)
      ? settings.whitelist.filter((item) =>
          items.includes(item),
        )
      : [],
    blacklist: Array.isArray(settings.blacklist)
      ? settings.blacklist.filter((item) =>
          items.includes(item),
        )
      : [],
  };
}

// Membaca setting dari localStorage dengan fallback aman.
export function loadSpinWheelSettings(): SpinWheelSettings {
  if (typeof window === "undefined") {
    return DEFAULT_SETTINGS;
  }

  const storedValue = window.localStorage.getItem(
    SPIN_WHEEL_STORAGE_KEY,
  );

  if (!storedValue) {
    return DEFAULT_SETTINGS;
  }

  try {
    return normalizeSettings(JSON.parse(storedValue));
  } catch {
    return DEFAULT_SETTINGS;
  }
}

// Menyimpan setting spin wheel ke localStorage.
export function saveSpinWheelSettings(
  settings: SpinWheelSettings,
): void {
  window.localStorage.setItem(
    SPIN_WHEEL_STORAGE_KEY,
    JSON.stringify(normalizeSettings(settings)),
  );
}
