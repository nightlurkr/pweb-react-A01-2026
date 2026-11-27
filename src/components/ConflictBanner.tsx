// src/components/ConflictBanner.tsx
//
// Tampilkan peringatan kalau ada >= 2 lamaran berstatus INTERVIEW yang
// jadwalnya berselisih < 60 menit. Komponen ini dirender di App, di luar
// tab, supaya tetap terlihat walaupun filter di War Room sedang aktif.
// Pakai cariBentrok() dan formatJadwal() dari utils/schedule.ts.
// Kalau tidak ada bentrok, kembalikan null.

import type { Application } from "../types";
import { cariBentrok, formatJadwal } from "../utils/schedule";
import "./conflictBanner.css";

interface ConflictBannerProps {
  applications: Application[];
}

export function ConflictBanner({ applications }: ConflictBannerProps) {
  const bentrok = cariBentrok(applications);

  if (bentrok.length === 0) return null;

  return (
    <div className="conflict-banner" role="alert">
      <strong>⚠ Jadwal Interview Bentrok</strong>
      <ul>
        {bentrok.map((c, idx) => (
          <li key={idx}>
            <strong>{c.a.company}</strong> ({c.a.role}) — {formatJadwal(c.a.interviewDateTime as string)}
            {" "}vs{" "}
            <strong>{c.b.company}</strong> ({c.b.role}) — {formatJadwal(c.b.interviewDateTime as string)}
            {" "}&middot; berselisih {Math.abs(new Date(c.a.interviewDateTime as string).getTime() - new Date(c.b.interviewDateTime as string).getTime()) / 60000} menit
          </li>
        ))}
      </ul>
    </div>
  );
}
