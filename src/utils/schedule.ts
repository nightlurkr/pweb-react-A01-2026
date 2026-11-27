import type { Application } from "../types";

export const BATAS_GHOSTING_HARI = 14;
export const BATAS_BENTROK_MENIT = 60;

const SEHARI_MS = 24 * 60 * 60 * 1000;

/**
 * Lamaran dianggap rawan ghosting kalau statusnya APPLIED atau SCREENING
 * dan sudah lebih dari 14 hari tidak berubah. Dihitung langsung dari
 * lastUpdatedAt, tidak pernah disimpan ke state terpisah.
 */
export function isRawanGhosting(app: Application, sekarang: number = Date.now()): boolean {
  if (app.status !== "APPLIED" && app.status !== "SCREENING") return false;
  const selisihHari = (sekarang - new Date(app.lastUpdatedAt).getTime()) / SEHARI_MS;
  return selisihHari > BATAS_GHOSTING_HARI;
}

/**
 * Immutable: kembalikan Application baru dengan lastUpdatedAt dimundurkan
 * `hari` hari. Dipakai tombol "Simulasi +15 Hari" di War Room supaya badge
 * Rawan Ghosting bisa diuji langsung saat demo tanpa perlu nunggu 14 hari
 * beneran.
 */
export function simulasikanMundurHari(app: Application, hari: number = 15): Application {
  const waktuBaru = new Date(new Date(app.lastUpdatedAt).getTime() - hari * SEHARI_MS);
  return {
    ...app,
    lastUpdatedAt: waktuBaru.toISOString(),
  };
}

export interface Bentrok {
  a: Application;
  b: Application;
  selisihMenit: number;
}

/**
 * Mencari pasangan lamaran berstatus INTERVIEW yang jadwalnya berselisih
 * kurang dari 60 menit. Selalu dipanggil dengan seluruh data, bukan data
 * yang sudah ter-filter.
 */
export function cariBentrok(applications: Application[]): Bentrok[] {
  const jadwal = applications
    .filter((a) => a.status === "INTERVIEW" && a.interviewDateTime !== undefined)
    .map((a) => ({ app: a, waktu: new Date(a.interviewDateTime as string).getTime() }))
    .filter((x) => Number.isFinite(x.waktu))
    .sort((x, y) => x.waktu - y.waktu);

  const hasil: Bentrok[] = [];
  for (let i = 0; i < jadwal.length - 1; i++) {
    const kini = jadwal[i];
    const berikut = jadwal[i + 1];
    if (kini === undefined || berikut === undefined) continue;

    const selisihMenit = (berikut.waktu - kini.waktu) / 60000;
    if (selisihMenit < BATAS_BENTROK_MENIT) {
      hasil.push({ a: kini.app, b: berikut.app, selisihMenit: Math.round(selisihMenit) });
    }
  }
  return hasil;
}

export function formatJadwal(iso: string): string {
  const d = new Date(iso);
  if (!Number.isFinite(d.getTime())) return iso;
  return d.toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}