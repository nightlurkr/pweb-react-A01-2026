// src/utils/stateMachine.ts
//
// Aturan perpindahan status lamaran ("Diagram State Machine") — murni fungsi,
// tanpa side effect, tanpa React. Berdasarkan tabel "Aturan Main" di spec:
//
//   - Status hanya boleh pindah mengikuti arah di bawah.
//   - OFFER dan REJECTED final (tidak ada transisi keluar).
//   - Khusus GHOSTED boleh kembali ke SCREENING (satu-satunya transisi keluar
//     dari GHOSTED).
//   - Dari status manapun yang belum final, lamaran boleh ditolak (REJECTED)
//     atau ter-ghosting (GHOSTED) — sesuai alur rekrutmen nyata (HRD bisa
//     berhenti merespon atau menolak di tahap mana saja sebelum OFFER).
//   - WISHLIST tidak bisa langsung ke OFFER/SCREENING/INTERVIEW (lihat
//     testcase 5 di spec), harus lewat APPLIED dulu.
//
// Graph:
//   WISHLIST  -> APPLIED, REJECTED
//   APPLIED   -> SCREENING, REJECTED, GHOSTED
//   SCREENING -> INTERVIEW, REJECTED, GHOSTED
//   INTERVIEW -> OFFER, REJECTED, GHOSTED
//   GHOSTED   -> SCREENING
//   OFFER     -> (final)
//   REJECTED  -> (final)

import type { Application, ApplicationStatus } from "../types";

export const TRANSITIONS: Record<ApplicationStatus, ApplicationStatus[]> = {
  WISHLIST: ["APPLIED", "REJECTED"],
  APPLIED: ["SCREENING", "REJECTED", "GHOSTED"],
  SCREENING: ["INTERVIEW", "REJECTED", "GHOSTED"],
  INTERVIEW: ["OFFER", "REJECTED", "GHOSTED"],
  GHOSTED: ["SCREENING"],
  OFFER: [],
  REJECTED: [],
};

export const STATUS_LABELS: Record<ApplicationStatus, string> = {
  WISHLIST: "Wishlist",
  APPLIED: "Applied",
  SCREENING: "Screening",
  INTERVIEW: "Interview",
  OFFER: "Offer",
  REJECTED: "Rejected",
  GHOSTED: "Ghosted",
};

/** Daftar status tujuan yang sah dari status saat ini. */
export function getValidNextStatuses(
  current: ApplicationStatus
): ApplicationStatus[] {
  return TRANSITIONS[current];
}

/** Apakah pindah dari `current` ke `target` sah menurut diagram state machine. */
export function canTransition(
  current: ApplicationStatus,
  target: ApplicationStatus
): boolean {
  return TRANSITIONS[current].includes(target);
}

/** OFFER & REJECTED tidak punya transisi keluar sama sekali. */
export function isFinalStatus(status: ApplicationStatus): boolean {
  return TRANSITIONS[status].length === 0;
}

export type TransitionFormData = Pick<
  Application,
  "cvVersion" | "appliedDate" | "interviewDateTime" | "salaryOffer" | "workMode"
>;

export interface TransitionValidationResult {
  valid: boolean;
  /** Nama field yang masih kosong/tidak valid untuk transisi ini. */
  missingFields: string[];
}

/**
 * Validasi syarat data wajib sebelum transisi ke `target` benar-benar
 * dieksekusi (sesuai tabel Aturan Main):
 *   - ke APPLIED  wajib cvVersion & appliedDate
 *   - ke INTERVIEW wajib interviewDateTime
 *   - ke OFFER    wajib salaryOffer > 0 & workMode
 * Status lain (SCREENING, REJECTED, GHOSTED, WISHLIST) tidak punya syarat
 * data tambahan.
 */
export function validateTransitionRequirements(
  target: ApplicationStatus,
  data: Partial<TransitionFormData>
): TransitionValidationResult {
  const missingFields: string[] = [];

  if (target === "APPLIED") {
    if (!data.cvVersion || data.cvVersion.trim() === "") {
      missingFields.push("cvVersion");
    }
    if (!data.appliedDate || data.appliedDate.trim() === "") {
      missingFields.push("appliedDate");
    }
  }

  if (target === "INTERVIEW") {
    if (!data.interviewDateTime || data.interviewDateTime.trim() === "") {
      missingFields.push("interviewDateTime");
    }
  }

  if (target === "OFFER") {
    if (typeof data.salaryOffer !== "number" || data.salaryOffer <= 0) {
      missingFields.push("salaryOffer");
    }
    if (!data.workMode) {
      missingFields.push("workMode");
    }
  }

  return { valid: missingFields.length === 0, missingFields };
}

/**
 * Gabungan canTransition + validateTransitionRequirements, dipakai langsung
 * oleh form Detail Lamaran (Fitur 4) sebelum commit perubahan status.
 */
export function attemptTransition(
  application: Pick<Application, "status">,
  target: ApplicationStatus,
  data: Partial<TransitionFormData>
): { ok: true } | { ok: false; reason: string; missingFields: string[] } {
  if (!canTransition(application.status, target)) {
    return {
      ok: false,
      reason: `Tidak bisa pindah dari ${STATUS_LABELS[application.status]} ke ${STATUS_LABELS[target]}.`,
      missingFields: [],
    };
  }

  const validation = validateTransitionRequirements(target, data);
  if (!validation.valid) {
    return {
      ok: false,
      reason: `Lengkapi field berikut dulu: ${validation.missingFields.join(", ")}.`,
      missingFields: validation.missingFields,
    };
  }

  return { ok: true };
}
