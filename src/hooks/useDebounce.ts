import { useEffect, useState } from "react";

/**
 * Mengembalikan nilai yang tertunda selama delay milidetik.
 * Setiap kali value berubah sebelum waktunya habis, timer lama
 * dibersihkan di fungsi cleanup, jadi hanya ketikan terakhir yang lolos.
 */
export function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
