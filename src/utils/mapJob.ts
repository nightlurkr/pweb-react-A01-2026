import type { Application, JobListing, WorkMode } from "../types";

/** Menebak mode kerja dari teks lokasi, misal "Surabaya (Hybrid)". */
export function tebakWorkMode(lokasi: string): WorkMode {
  const teks = lokasi.toLowerCase();
  if (teks.includes("hybrid")) return "Hybrid";
  if (teks.includes("onsite") || teks.includes("on-site")) return "Onsite";
  return "Remote";
}

export function buatIdLamaran(): string {
  return crypto.randomUUID();
}

/** Mengubah 1 lowongan jadi lamaran baru berstatus WISHLIST. */
export function jobKeLamaran(job: JobListing): Application {
  const sekarang = new Date().toISOString();
  return {
    id: buatIdLamaran(),
    company: job.company_name,
    role: job.title,
    workMode: tebakWorkMode(job.candidate_required_location),
    status: "WISHLIST",
    requiredSkills: job.tags,
    lastUpdatedAt: sekarang,
    checklist: [],
    activityLogs: [
      {
        id: crypto.randomUUID(),
        timestamp: sekarang,
        message: "Lamaran dibuat dari daftar lowongan (status WISHLIST)",
      },
    ],
  };
}

/** Anti-duplikat: pasangan company + role tidak boleh sama, abaikan huruf besar kecil. */
export function sudahDilamar(
  applications: Application[],
  company: string,
  role: string
): boolean {
  const kunci = `${company.trim().toLowerCase()}|${role.trim().toLowerCase()}`;
  return applications.some(
    (a) => `${a.company.trim().toLowerCase()}|${a.role.trim().toLowerCase()}` === kunci
  );
}
