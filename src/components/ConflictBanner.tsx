// Bagian Orang B (Dave), bagian dari Fitur 3.
//
// Yang perlu dibuat:
//   Tampilkan peringatan kalau ada >= 2 lamaran berstatus INTERVIEW yang
//   jadwalnya berselisih < 60 menit. Komponen ini dirender di App, di luar
//   tab, supaya tetap terlihat walaupun filter di War Room sedang aktif.
//   Pakai cariBentrok() dan formatJadwal() dari utils/schedule.ts.
//   Kalau tidak ada bentrok, kembalikan null.
import type { Application } from "../types";

interface ConflictBannerProps {
  applications: Application[];
}

export function ConflictBanner({ applications }: ConflictBannerProps) {
  void applications;
  return null;
}
