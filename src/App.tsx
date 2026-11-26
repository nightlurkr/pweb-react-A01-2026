import { useState } from "react";
import type { Application, JobListing } from "./types";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { jobKeLamaran, sudahDilamar } from "./utils/mapJob";
import { SkillProfile } from "./components/SkillProfile";
import { JobExplorer } from "./components/JobExplorer";
import { ApplicationForm } from "./components/ApplicationForm";
import { StatsDashboard } from "./components/StatsDashboard";
import { OfferComparator } from "./components/OfferComparator";
import { ConflictBanner } from "./components/ConflictBanner";
import { WarRoom } from "./components/WarRoom";
import "./App.css";

type Tab = "eksplorasi" | "warroom" | "banding";

const SKILL_AWAL = ["React", "TypeScript", "CSS"];

export default function App() {
  // Dua state utama aplikasi, keduanya ikut tersimpan di localStorage.
  const [applications, setApplications] = useLocalStorage<Application[]>(
    "magang.applications",
    []
  );
  const [kaptenSkills, setKaptenSkills] = useLocalStorage<string[]>(
    "magang.skills",
    SKILL_AWAL
  );

  const [tab, setTab] = useState<Tab>("eksplorasi");

  const simpanDariLowongan = (job: JobListing) => {
    if (sudahDilamar(applications, job.company_name, job.title)) return;
    setApplications([...applications, jobKeLamaran(job)]);
  };

  const tambahLamaran = (app: Application) => {
    setApplications([...applications, app]);
  };

  const tabs: Array<{ id: Tab; label: string }> = [
    { id: "eksplorasi", label: "Eksplorasi Lowongan" },
    { id: "warroom", label: `War Room (${applications.length})` },
    { id: "banding", label: "Bandingkan Offer" },
  ];

  return (
    <div className="app">
      <header className="topbar">
        <h1>Aku Mw Magang</h1>
        <nav className="tabs">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              className={tab === t.id ? "tab aktif" : "tab"}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="isi">
        {/* Banner bentrok sengaja di luar tab, supaya selalu terlihat. */}
        <ConflictBanner applications={applications} />

        <StatsDashboard applications={applications} />

        {tab === "eksplorasi" && (
          <div className="dua-kolom">
            <aside>
              <SkillProfile skills={kaptenSkills} onChange={setKaptenSkills} />
              <ApplicationForm applications={applications} onTambah={tambahLamaran} />
            </aside>
            <JobExplorer
              applications={applications}
              kaptenSkills={kaptenSkills}
              onSimpan={simpanDariLowongan}
            />
          </div>
        )}

        {tab === "warroom" && (
          <WarRoom
            applications={applications}
            setApplications={setApplications}
            kaptenSkills={kaptenSkills}
          />
        )}

        {tab === "banding" && (
          <OfferComparator applications={applications} kaptenSkills={kaptenSkills} />
        )}
      </main>
    </div>
  );
}
