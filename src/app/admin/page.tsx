"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import {
  DEFAULT_SETTINGS,
  loadSpinWheelSettings,
  saveSpinWheelSettings,
} from "@/lib/spin-wheel-storage";
import type { SpinWheelSettings } from "@/types/spin-wheel";
import {
  parseItems,
  shuffleItems,
} from "@/utils/spin-wheel";

export default function AdminPage() {
  // Menyimpan isi textarea daftar pilihan.
  const [inputValue, setInputValue] = useState(
    DEFAULT_SETTINGS.items.join("\n"),
  );

  // Menyimpan item yang tidak boleh menang.
  const [blacklist, setBlacklist] = useState<string[]>([]);

  // Menyimpan pemenang yang dipaksa.
  const [selectedWinner, setSelectedWinner] =
    useState("");

  // Menandai apakah pemenang dihapus setelah spin.
  const [
    removeWinnerAfterSpin,
    setRemoveWinnerAfterSpin,
  ] = useState(false);

  // Menyimpan pesan status penyimpanan.
  const [status, setStatus] = useState("");

  // Menyimpan kata pencarian blacklist.
  const [blacklistSearch, setBlacklistSearch] =
    useState("");

  // Menyimpan kata pencarian data aktif.
  const [activeSearch, setActiveSearch] = useState("");

  const items = useMemo(
    () => parseItems(inputValue),
    [inputValue],
  );

  const activeItems = useMemo(
    () =>
      items.filter(
        (item) => !blacklist.includes(item),
      ),
    [blacklist, items],
  );

  const filteredActiveOptions = useMemo(() => {
    const searchValue = activeSearch.toLowerCase();

    return activeItems.filter((item) =>
      item.toLowerCase().includes(searchValue),
    );
  }, [activeItems, activeSearch]);

  const filteredBlacklistOptions = useMemo(() => {
    const searchValue = blacklistSearch.toLowerCase();

    return blacklist.filter((item) =>
      item.toLowerCase().includes(searchValue),
    );
  }, [blacklist, blacklistSearch]);

  const activeItemsCount = items.length - blacklist.length;

  /**
   * Membaca setting tersimpan ketika admin dibuka.
   */
  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      const settings = loadSpinWheelSettings();

      setInputValue(settings.items.join("\n"));
      setBlacklist(settings.blacklist);
      setRemoveWinnerAfterSpin(
        settings.removeWinnerAfterSpin,
      );
      setSelectedWinner(settings.selectedWinner);
      setStatus("Setting siap diedit.");
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  function syncList(
    list: string[],
    item: string,
    isChecked: boolean,
  ): string[] {
    if (isChecked) {
      return [...new Set([...list, item])];
    }

    return list.filter(
      (currentItem) => currentItem !== item,
    );
  }

  function buildSettings(
    nextItems = items,
    nextSelectedWinner = selectedWinner,
    nextBlacklist = blacklist,
    nextRemoveWinnerAfterSpin =
      removeWinnerAfterSpin,
  ): SpinWheelSettings {
    return {
      items: nextItems,
      removeWinnerAfterSpin:
        nextRemoveWinnerAfterSpin,
      selectedWinner: nextItems.includes(
        nextSelectedWinner,
      )
        ? nextSelectedWinner
        : "",
      blacklist: nextBlacklist.filter((item) =>
        nextItems.includes(item),
      ),
    };
  }

  /**
   * Menyimpan perubahan setting pemenang secara langsung.
   */
  function persistWinnerSettings(
    nextSelectedWinner = selectedWinner,
    nextBlacklist = blacklist,
    nextRemoveWinnerAfterSpin =
      removeWinnerAfterSpin,
  ): void {
    if (items.length < 2) {
      setStatus("Minimal dua pilihan harus tersedia.");
      return;
    }

    saveSpinWheelSettings(
      buildSettings(
        items,
        nextSelectedWinner,
        nextBlacklist,
        nextRemoveWinnerAfterSpin,
      ),
    );
    setStatus(
      "Setting pemenang tersimpan. Akan dipakai saat SPIN ditekan.",
    );
  }

  /**
   * Menyimpan seluruh setting admin ke localStorage.
   */
  function handleSaveSettings(): void {
    if (items.length < 2) {
      setStatus("Minimal dua pilihan harus tersedia.");
      return;
    }

    const settings = buildSettings();

    saveSpinWheelSettings(settings);
    setStatus("Setting berhasil disimpan.");
  }

  /**
   * Mengacak urutan daftar pilihan.
   */
  function handleShuffleItems(): void {
    if (items.length < 2) {
      setStatus("Minimal dua pilihan harus tersedia.");
      return;
    }

    setInputValue(shuffleItems(items).join("\n"));
    setStatus("Urutan daftar berhasil diacak.");
  }

  function handleBlacklistChange(
    item: string,
    isChecked: boolean,
  ): void {
    let nextSelectedWinner = selectedWinner;
    const nextBlacklist = syncList(
      blacklist,
      item,
      isChecked,
    );

    if (isChecked && selectedWinner === item) {
      nextSelectedWinner = "";
    }

    setBlacklist(nextBlacklist);
    setSelectedWinner(nextSelectedWinner);
    persistWinnerSettings(
      nextSelectedWinner,
      nextBlacklist,
    );
  }

  function handleRemoveBlacklistItem(item: string): void {
    handleBlacklistChange(item, false);
  }

  function handleSelectedWinnerChange(
    nextSelectedWinner: string,
  ): void {
    setSelectedWinner(nextSelectedWinner);
    persistWinnerSettings(
      nextSelectedWinner,
      blacklist,
    );
  }

  function handleRemoveWinnerSettingChange(
    nextRemoveWinnerAfterSpin: boolean,
  ): void {
    setRemoveWinnerAfterSpin(
      nextRemoveWinnerAfterSpin,
    );
    persistWinnerSettings(
      selectedWinner,
      blacklist,
      nextRemoveWinnerAfterSpin,
    );
  }

  return (
    <main className="adminPage">
      <section className="adminHeader">
        <div>
          <h1>Admin Panel</h1>
          <p>
            Atur daftar, target pemenang, dan
            blacklist.
          </p>
        </div>

        <Link className="screenLink" href="/">
          Buka Spin
        </Link>
      </section>

      <section className="adminGrid">
        <div className="adminCard">
          <h2>Daftar Pilihan</h2>

          {/* Input daftar pilihan roda. */}
          <textarea
            value={inputValue}
            onChange={(event) =>
              setInputValue(event.target.value)
            }
          />

          <div className="buttonRow">
            {/* Mengacak urutan item. */}
            <button
              type="button"
              className="secondaryButton"
              onClick={handleShuffleItems}
            >
              Acak Urutan
            </button>

            {/* Menyimpan setting admin. */}
            <button
              type="button"
              className="primaryButton"
              onClick={handleSaveSettings}
            >
              Simpan Setting
            </button>
          </div>

          <p className="note">{status}</p>
        </div>

        <div className="adminCard">
          <h2>Setting Pemenang</h2>

          <div className="trackingSummary">
            <span>Total: {items.length}</span>
            <span>Aktif: {activeItemsCount}</span>
            <span>Blacklist: {blacklist.length}</span>
          </div>

          <label className="fieldLabel">
            Target pemenang
            <select
              value={selectedWinner}
              onChange={(event) =>
                handleSelectedWinnerChange(
                  event.target.value,
                )
              }
            >
              <option value="">
                Acak otomatis di luar blacklist
              </option>
              {items.map((item) => (
                <option
                  key={item}
                  value={item}
                  disabled={blacklist.includes(item)}
                >
                  {item}
                </option>
              ))}
            </select>
          </label>

          <label className="toggleField">
            <input
              type="checkbox"
              checked={removeWinnerAfterSpin}
              onChange={(event) =>
                handleRemoveWinnerSettingChange(
                  event.target.checked,
                )
              }
            />
            <span>
              Hapus pemenang dari pilihan setelah
              spin
            </span>
          </label>

          <div className="winnerLists">
            <div className="listPanel">
              <h3>Data Aktif</h3>

              <label className="searchField">
                Cari data aktif
                <input
                  type="search"
                  value={activeSearch}
                  placeholder="Ketik nama pilihan..."
                  onChange={(event) =>
                    setActiveSearch(event.target.value)
                  }
                />
              </label>

              <div className="select2List">
                {filteredActiveOptions.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className="select2Option"
                    onClick={() =>
                      handleBlacklistChange(item, true)
                    }
                  >
                    <span>{item}</span>
                    <strong>Blacklist</strong>
                  </button>
                ))}

                {filteredActiveOptions.length === 0 && (
                  <p className="emptyState">
                    Tidak ada data aktif yang cocok.
                  </p>
                )}
              </div>
            </div>

            <div className="listPanel">
              <h3>Blacklist</h3>

              <label className="searchField">
                Cari blacklist
                <input
                  type="search"
                  value={blacklistSearch}
                  placeholder="Ketik nama pilihan..."
                  onChange={(event) =>
                    setBlacklistSearch(
                      event.target.value,
                    )
                  }
                />
              </label>

              <div className="select2List">
                {filteredBlacklistOptions.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className="select2Option select2OptionActive"
                    onClick={() =>
                      handleRemoveBlacklistItem(item)
                    }
                  >
                    <span>{item}</span>
                    <strong>Aktifkan</strong>
                  </button>
                ))}

                {filteredBlacklistOptions.length === 0 && (
                  <p className="emptyState">
                    Tidak ada blacklist yang cocok.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
