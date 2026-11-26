import type { Application, WorkMode } from "../types";
import { hitungSkillMatch } from "./skillMatch";
import { isRawanGhosting } from "./schedule";

export interface Statistik {
  totalLamaran: number;
  responseRate: number;
  interviewRate: number;
  rawanGhosting: number;
  totalOffer: number;
}

// Status yang menandakan HRD sudah merespons lamaran Kapten.
const DIRESPONS: Application["status"][] = ["SCREENING", "INTERVIEW", "OFFER", "REJECTED"];

/** Semua angka dihitung ulang dari applications, tidak ada useState terpisah. */
export function hitungStatistik(applications: Application[]): Statistik {
  const total = applications.length;
  const direspons = applications.filter((a) => DIRESPONS.includes(a.status)).length;
  const interview = applications.filter(
    (a) => a.status === "INTERVIEW" || a.status === "OFFER"
  ).length;

  const persen = (bagian: number): number =>
    total === 0 ? 0 : Math.round((bagian / total) * 100);

  return {
    totalLamaran: total,
    responseRate: persen(direspons),
    interviewRate: persen(interview),
    rawanGhosting: applications.filter((a) => isRawanGhosting(a)).length,
    totalOffer: applications.filter((a) => a.status === "OFFER").length,
  };
}

// Skor Mode Kerja sesuai Aturan Main.
const SKOR_MODE: Record<WorkMode, number> = { Remote: 100, Hybrid: 75, Onsite: 50 };

export interface RincianOffer {
  skorGaji: number;
  skorMode: number;
  skorSkill: number;
  total: number;
  matchPercent: number;
}

/**
 * Total = (Normalisasi Gaji x 50%) + (Skor Mode Kerja x 25%) + (Skill Match % x 25%).
 * Gaji dinormalisasi terhadap gaji tertinggi di antara dua offer yang dibandingkan,
 * jadi offer dengan gaji terbesar selalu mendapat 50 poin penuh.
 */
export function hitungSkorOffer(
  app: Application,
  gajiTertinggi: number,
  kaptenSkills: string[]
): RincianOffer {
  const gaji = app.salaryOffer ?? 0;
  const skorGaji = gajiTertinggi === 0 ? 0 : (gaji / gajiTertinggi) * 50;
  const skorMode = (SKOR_MODE[app.workMode] / 100) * 25;
  const matchPercent = hitungSkillMatch(app.requiredSkills, kaptenSkills).percent;
  const skorSkill = (matchPercent / 100) * 25;

  return {
    skorGaji,
    skorMode,
    skorSkill,
    total: skorGaji + skorMode + skorSkill,
    matchPercent,
  };
}

export function formatRupiah(nominal: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(nominal);
}
