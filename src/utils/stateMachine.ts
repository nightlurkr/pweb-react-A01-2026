// Bagian Orang B (Dave).
//
// Yang perlu dibuat di file ini:
//   1. TRANSISI: Record<ApplicationStatus, ApplicationStatus[]> sesuai
//      docs/STATE-MACHINE.md. OFFER dan REJECTED isinya array kosong.
//   2. tujuanSah(status): daftar status tujuan yang boleh dipilih.
//   3. bolehPindah(dari, ke): boolean.
//   4. fieldWajib(ke): field yang harus terisi sebelum pindah.
//      APPLIED butuh cvVersion + appliedDate.
//      INTERVIEW butuh interviewDateTime.
//      OFFER butuh salaryOffer > 0 + workMode.
//   5. validasiPindah(app, ke, input): pesan error atau null.
//
// Diagram dan tabel acuannya ada di docs/STATE-MACHINE.md.
import type { ApplicationStatus } from "../types";

export const TRANSISI: Record<ApplicationStatus, ApplicationStatus[]> = {
  WISHLIST: ["APPLIED"],
  APPLIED: ["SCREENING", "GHOSTED", "REJECTED"],
  SCREENING: ["INTERVIEW", "GHOSTED", "REJECTED"],
  INTERVIEW: ["OFFER", "REJECTED"],
  GHOSTED: ["SCREENING"],
  OFFER: [],
  REJECTED: [],
};

export function tujuanSah(status: ApplicationStatus): ApplicationStatus[] {
  return TRANSISI[status];
}

export function bolehPindah(dari: ApplicationStatus, ke: ApplicationStatus): boolean {
  return TRANSISI[dari].includes(ke);
}
