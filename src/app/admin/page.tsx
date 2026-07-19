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

  // Menyimpan item yang boleh menang.
  const [whitelist, setWhitelist] = useState<string[]>([]);

  // Menyimpan item yang tidak boleh menang.
  const [blacklist, setBlacklist] = useState<string[]>([]);

  // Menyimpan pemenang yang dipaksa.
  const [selectedWinner, setSelectedWinner] =
    useState("");

  // Menyimpan pesan status penyimpanan.
  const [status, setStatus] = useState("");

  const items = useMemo(
    () => parseItems(inputValue),
    [inputValue],
  );

  /**
   * Membaca setting tersimpan ketika admin dibuka.
   */
  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      const settings = loadSpinWheelSettings();

      setInputValue(settings.items.join("\n"));
      setWhitelist(settings.whitelist);
      setBlacklist(settings.blacklist);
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
    nextWhitelist = whitelist,
    nextBlacklist = blacklist,
  ): SpinWheelSettings {
    return {
      items: nextItems,
      selectedWinner: nextItems.includes(
        nextSelectedWinner,
      )
        ? nextSelectedWinner
        : "",
      whitelist: nextWhitelist.filter((item) =>
        nextItems.includes(item),
      ),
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
    nextWhitelist = whitelist,
    nextBlacklist = blacklist,
  ): void {
    if (items.length < 2) {
      setStatus("Minimal dua pilihan harus tersedia.");
      return;
    }

    saveSpinWheelSettings(
      buildSettings(
        items,
        nextSelectedWinner,
        nextWhitelist,
        nextBlacklist,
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

  function handleWhitelistChange(
    item: string,
    isChecked: boolean,
  ): void {
    const nextWhitelist = syncList(
      whitelist,
      item,
      isChecked,
    );
    let nextBlacklist = blacklist;

    if (isChecked) {
      nextBlacklist = blacklist.filter(
          (blacklistItem) => blacklistItem !== item,
      );
    }

    setWhitelist(nextWhitelist);
    setBlacklist(nextBlacklist);
    persistWinnerSettings(
      selectedWinner,
      nextWhitelist,
      nextBlacklist,
    );
  }

  function handleBlacklistChange(
    item: string,
    isChecked: boolean,
  ): void {
    let nextSelectedWinner = selectedWinner;
    let nextWhitelist = whitelist;
    const nextBlacklist = syncList(
      blacklist,
      item,
      isChecked,
    );

    if (isChecked) {
      nextWhitelist = whitelist.filter(
          (whitelistItem) => whitelistItem !== item,
      );

      if (selectedWinner === item) {
        nextSelectedWinner = "";
      }
    }

    setBlacklist(nextBlacklist);
    setWhitelist(nextWhitelist);
    setSelectedWinner(nextSelectedWinner);
    persistWinnerSettings(
      nextSelectedWinner,
      nextWhitelist,
      nextBlacklist,
    );
  }

  function handleSelectedWinnerChange(
    nextSelectedWinner: string,
  ): void {
    setSelectedWinner(nextSelectedWinner);
    persistWinnerSettings(
      nextSelectedWinner,
      whitelist,
      blacklist,
    );
  }

  return (
    <main className="adminPage">
      <section className="adminHeader">
        <div>
          <h1>Admin Panel</h1>
          <p>
            Atur daftar, target pemenang, whitelist,
            dan blacklist.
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
                Acak sesuai whitelist dan blacklist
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

          <div className="winnerLists">
            <div>
              <h3>Whitelist</h3>

              <div className="checkList">
                {items.map((item) => (
                  <label key={item}>
                    <input
                      type="checkbox"
                      checked={whitelist.includes(item)}
                      disabled={blacklist.includes(item)}
                      onChange={(event) =>
                        handleWhitelistChange(
                          item,
                          event.target.checked,
                        )
                      }
                    />
                    <span>{item}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <h3>Blacklist</h3>

              <div className="checkList">
                {items.map((item) => (
                  <label key={item}>
                    <input
                      type="checkbox"
                      checked={blacklist.includes(item)}
                      disabled={whitelist.includes(item)}
                      onChange={(event) =>
                        handleBlacklistChange(
                          item,
                          event.target.checked,
                        )
                      }
                    />
                    <span>{item}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

    </main>
  );
}
