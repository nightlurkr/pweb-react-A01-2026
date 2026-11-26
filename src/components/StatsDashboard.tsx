import type { Application } from "../types";
import { hitungStatistik } from "../utils/stats";

interface StatsDashboardProps {
  applications: Application[];
}

export function StatsDashboard({ applications }: StatsDashboardProps) {
  // Derived state: dihitung dari applications setiap render.
  const stat = hitungStatistik(applications);

  const kartu = [
    { label: "Total Lamaran", nilai: String(stat.totalLamaran), catatan: "lamaran tersimpan" },
    { label: "Response Rate", nilai: `${stat.responseRate}%`, catatan: "direspons HRD" },
    { label: "Interview Rate", nilai: `${stat.interviewRate}%`, catatan: "masuk interview" },
    { label: "Rawan Ghosting", nilai: String(stat.rawanGhosting), catatan: "> 14 hari diam" },
    { label: "Total Offer", nilai: String(stat.totalOffer), catatan: "tawaran masuk" },
  ];

  return (
    <section className="statistik">
      {kartu.map((k) => (
        <article key={k.label} className="card stat">
          <p className="stat-label">{k.label}</p>
          <p className="stat-nilai">{k.nilai}</p>
          <p className="stat-catatan">{k.catatan}</p>
        </article>
      ))}
    </section>
  );
}
