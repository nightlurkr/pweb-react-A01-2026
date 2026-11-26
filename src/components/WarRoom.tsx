// Bagian Orang B (Dave): Fitur 3, 4, 5, dan 6.
//
// Fitur 3 War Room Pipeline
//   Daftar seluruh lamaran: status, versi CV, progress checklist (x/y),
//   dan Skill Match % (pakai hitungSkillMatch dari utils/skillMatch).
//   Filter gabungan: pencarian teks, filter status, toggle "Hanya Rawan
//   Ghosting" (pakai isRawanGhosting dari utils/schedule), dan sorting
//   Terbaru / Jadwal Interview Terdekat / Offer Tertinggi.
//   Tombol "Simulasi +15 Hari" pada lamaran APPLIED/SCREENING yang
//   memundurkan lastUpdatedAt 15 hari.
//
// Fitur 4 Detail Lamaran
//   Transisi status pakai tujuanSah() dari utils/stateMachine, input
//   kondisional sesuai status tujuan, nested checklist yang diupdate
//   secara immutable, dan activity log otomatis.
//
// Fitur 5 Interview Prep Timer
//   Minimal 5 pertanyaan, countdown 02:00, Start/Pause, Reset, Soal
//   Berikutnya. Wajib clearInterval di return useEffect.
//
// Fitur 6 Undo Delete
//   Toast Undo 5 detik, id setTimeout disimpan di useRef dan dibersihkan
//   dengan clearTimeout kalau ada penghapusan beruntun.
//
// Semua perubahan state lewat setApplications dan wajib immutable.
import type { Application } from "../types";

interface WarRoomProps {
  applications: Application[];
  setApplications: (apps: Application[]) => void;
  kaptenSkills: string[];
}

export function WarRoom({ applications, setApplications, kaptenSkills }: WarRoomProps) {
  void setApplications;
  void kaptenSkills;

  return (
    <section className="card">
      <h2>War Room Lamaran</h2>
      <p className="kosong">
        Bagian ini sedang dikerjakan (Fitur 3 sampai 6). Saat ini ada{" "}
        {applications.length} lamaran tersimpan.
      </p>
    </section>
  );
}
