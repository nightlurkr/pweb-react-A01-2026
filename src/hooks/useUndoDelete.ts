// src/hooks/useUndoDelete.ts
//
// Fitur 6: Undo Delete (5 detik) — logic-nya dipisah dari UI (UndoToast.tsx)
// supaya gampang ditest/dipakai ulang.
//
// Aturan:
//   - Hapus lamaran -> langsung hilang dari daftar utama, tapi disimpan
//     sementara ("pending") selama 5 detik, selama itu bisa di-Undo.
//   - ID setTimeout disimpan di useRef (bukan state) karena kita cuma perlu
//     membersihkannya (clearTimeout), tidak perlu trigger re-render.
//   - Kalau user hapus lamaran ke-2 dalam waktu < 5 detik, timer lama WAJIB
//     dibersihkan dengan clearTimeout sebelum timer baru dibuat — supaya
//     tidak ada timer "nyangkut" yang nge-trigger setelah komponen re-render
//     dengan pending item yang sudah beda.

import { useRef, useState, useCallback, useEffect } from "react";

const UNDO_WINDOW_MS = 5000;

export function useUndoDelete<T>() {
  const [pending, setPending] = useState<T | null>(null);
  const timeoutRef = useRef<number | null>(null);

  const clearPendingTimer = useCallback(() => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  /**
   * Panggil ini SETELAH item benar-benar dihapus dari state utama (applications).
   * `item` disimpan sebagai cadangan untuk di-restore kalau user klik Undo.
   */
  const scheduleDelete = useCallback(
    (item: T) => {
      // hapus berturut-turut < 5 detik -> bersihkan timer lama dulu
      clearPendingTimer();
      setPending(item);
      timeoutRef.current = window.setTimeout(() => {
        setPending(null);
        timeoutRef.current = null;
      }, UNDO_WINDOW_MS);
    },
    [clearPendingTimer]
  );

  /** Dipanggil saat user klik tombol Undo. Mengembalikan item yang harus di-restore, atau null kalau sudah lewat 5 detik. */
  const undo = useCallback((): T | null => {
    if (pending === null) return null;
    clearPendingTimer();
    const restored = pending;
    setPending(null);
    return restored;
  }, [pending, clearPendingTimer]);

  // cleanup kalau komponen unmount saat toast masih jalan
  useEffect(() => {
    return () => clearPendingTimer();
  }, [clearPendingTimer]);

  return { pending, scheduleDelete, undo };
}
