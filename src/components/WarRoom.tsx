// src/components/WarRoom.tsx
//
// Fitur 3, 4, 5, 6 digabung jadi satu komponen "War Room" yang dimount App
// sebagai satu tab (lihat App.tsx: <WarRoom applications setApplications
// kaptenSkills />). Tidak ada state terpisah untuk filter/selected di App —
// semuanya dikelola di sini:
//
//   - Fitur 3 (War Room Pipeline): daftar + filter gabungan + sorting +
//     Simulasi +15 Hari. (Banner bentrok sendiri ada di ConflictBanner.tsx,
//     dirender App di luar tab — tidak diulang di sini.)
//   - Fitur 4 (Detail Lamaran): begitu satu lamaran dipilih, tampilkan
//     <ApplicationDetail/> (state machine, checklist, activity log).
//   - Fitur 5 (Interview Prep Timer): dirender di dalam ApplicationDetail
//     sebagai salah satu tab-nya.
//   - Fitur 6 (Undo Delete): dikelola lewat hook useUndoDelete, toast-nya
//     tetap tampil di War Room baik sedang di daftar maupun di detail.

import { useMemo, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import type { Application, ApplicationStatus } from "../types";
import { STATUS_LABELS } from "../utils/stateMachine";
import { isRawanGhosting, simulasikanMundurHari } from "../utils/schedule";
import { hitungSkillMatch, warnaMatch } from "../utils/skillMatch";
import { useDebounce } from "../hooks/useDebounce";
import { useUndoDelete } from "../hooks/useUndoDelete";
import { ApplicationDetail } from "./ApplicationDetail";
import { UndoToast } from "./UndoToast";
import "./warRoom.css";

type SortMode = "terbaru" | "interview-terdekat" | "offer-tertinggi";

interface WarRoomProps {
  applications: Application[];
  setApplications: Dispatch<SetStateAction<Application[]>>;
  kaptenSkills: string[];
}

const ALL_STATUSES: ApplicationStatus[] = [
  "WISHLIST",
  "APPLIED",
  "SCREENING",
  "INTERVIEW",
  "OFFER",
  "REJECTED",
  "GHOSTED",
];

export function WarRoom({ applications, setApplications, kaptenSkills }: WarRoomProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebounce(searchInput, 400);
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | "ALL">("ALL");
  const [onlyGhostingRisk, setOnlyGhostingRisk] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>("terbaru");

  const { pending, scheduleDelete, undo } = useUndoDelete<Application>();

  function handleUpdateApplication(next: Application) {
    setApplications((prev) => prev.map((app) => (app.id === next.id ? next : app)));
  }

  function handleDeleteApplication(id: string) {
    const toDelete = applications.find((app) => app.id === id);
    if (!toDelete) return;
    setApplications((prev) => prev.filter((app) => app.id !== id));
    if (selectedId === id) setSelectedId(null);
    scheduleDelete(toDelete);
  }

  function handleUndo() {
    const restored = undo();
    if (restored) {
      setApplications((prev) => [...prev, restored]);
    }
  }

  const selectedApplication = applications.find((app) => app.id === selectedId) ?? null;

  const filteredAndSorted = useMemo(() => {
    const keyword = debouncedSearch.trim().toLowerCase();

    let result = applications.filter((app) => {
      const matchesKeyword =
        keyword === "" ||
        app.company.toLowerCase().includes(keyword) ||
        app.role.toLowerCase().includes(keyword);
      const matchesStatus = statusFilter === "ALL" || app.status === statusFilter;
      const matchesGhosting = !onlyGhostingRisk || isRawanGhosting(app);
      return matchesKeyword && matchesStatus && matchesGhosting;
    });

    result = [...result].sort((a, b) => {
      if (sortMode === "terbaru") {
        return new Date(b.lastUpdatedAt).getTime() - new Date(a.lastUpdatedAt).getTime();
      }
      if (sortMode === "interview-terdekat") {
        const aTime = a.interviewDateTime ? new Date(a.interviewDateTime).getTime() : Infinity;
        const bTime = b.interviewDateTime ? new Date(b.interviewDateTime).getTime() : Infinity;
        return aTime - bTime;
      }
      // offer-tertinggi
      const aSalary = a.salaryOffer ?? -Infinity;
      const bSalary = b.salaryOffer ?? -Infinity;
      return bSalary - aSalary;
    });

    return result;
  }, [applications, debouncedSearch, statusFilter, onlyGhostingRisk, sortMode]);

  return (
    <div className="war-room">
      {selectedApplication ? (
        <ApplicationDetail
          application={selectedApplication}
          onUpdate={handleUpdateApplication}
          onClose={() => setSelectedId(null)}
        />
      ) : (
        <div className="war-room-pipeline">
          <div className="war-room-pipeline__filters">
            <input
              type="text"
              placeholder="Cari company / role..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as ApplicationStatus | "ALL")}
            >
              <option value="ALL">Semua Status</option>
              {ALL_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {STATUS_LABELS[status]}
                </option>
              ))}
            </select>
            <label>
              <input
                type="checkbox"
                checked={onlyGhostingRisk}
                onChange={(e) => setOnlyGhostingRisk(e.target.checked)}
              />
              Hanya Rawan Ghosting
            </label>
            <select value={sortMode} onChange={(e) => setSortMode(e.target.value as SortMode)}>
              <option value="terbaru">Terbaru</option>
              <option value="interview-terdekat">Jadwal Interview Terdekat</option>
              <option value="offer-tertinggi">Offer Tertinggi</option>
            </select>
          </div>

          {filteredAndSorted.length === 0 ? (
            <p className="empty-state">Tidak ada lamaran yang cocok dengan filter ini.</p>
          ) : (
            <ul className="war-room-pipeline__list">
              {filteredAndSorted.map((app) => {
                const { percent } = hitungSkillMatch(app.requiredSkills, kaptenSkills);
                const warna = warnaMatch(percent);
                const ghostingRisk = isRawanGhosting(app);
                const doneCount = app.checklist.filter((c) => c.done).length;
                const totalCount = app.checklist.length;
                const canSimulate = app.status === "APPLIED" || app.status === "SCREENING";

                return (
                  <li key={app.id} className="application-card">
                    <div className="application-card__main" onClick={() => setSelectedId(app.id)}>
                      <div className="application-card__title">
                        <strong>{app.company}</strong> — {app.role}
                      </div>
                      <div className="application-card__meta">
                        <span className={`status-badge status-badge--${app.status.toLowerCase()}`}>
                          {STATUS_LABELS[app.status]}
                        </span>
                        <span className={`match-badge match-badge--${warna}`}>Match {percent}%</span>
                        {ghostingRisk && <span className="ghosting-badge">Rawan Ghosting</span>}
                        <span>CV: {app.cvVersion ?? "-"}</span>
                        <span>
                          Checklist: {doneCount}/{totalCount}
                        </span>
                      </div>
                    </div>
                    <div className="application-card__actions">
                      {canSimulate && (
                        <button
                          type="button"
                          onClick={() => handleUpdateApplication(simulasikanMundurHari(app, 15))}
                          title="Mundurkan lastUpdatedAt 15 hari untuk menguji badge Rawan Ghosting"
                        >
                          Simulasi +15 Hari
                        </button>
                      )}
                      <button type="button" onClick={() => handleDeleteApplication(app.id)}>
                        Hapus
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}

      <UndoToast pendingApplication={pending} onUndo={handleUndo} />
    </div>
  );
}
