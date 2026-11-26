import { useEffect, useState } from "react";

/**
 * State biasa yang isinya ikut tersimpan di localStorage.
 * Nilai awal dibaca sekali lewat lazy initializer, jadi localStorage
 * tidak dibaca ulang setiap kali komponen render.
 */
export function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => {
    const saved = localStorage.getItem(key);
    if (saved === null) return initialValue;
    try {
      return JSON.parse(saved) as T;
    } catch {
      // Isi localStorage rusak atau bukan JSON, pakai nilai awal.
      return initialValue;
    }
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue] as const;
}
