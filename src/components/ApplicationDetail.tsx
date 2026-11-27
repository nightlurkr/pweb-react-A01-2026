// src/components/ApplicationDetail.tsx
//
// Fitur 4: Detail Lamaran — State Machine, Checklist & Activity Log
//   - Hanya tampilkan status tujuan yang SAH (dari stateMachine.ts).
//   - Input kondisional muncul sesuai target status yang dipilih.
//   - Checklist nested di dalam Application, update WAJIB immutable.
//   - Activity log otomatis tiap transisi status + bisa tambah catatan manual.
//
// Komponen ini "dumb" terhadap penyimpanan: dia hanya menerima `application`
// + `onUpdate(nextApplication)`. Pemanggil (War Room / App) yang bertanggung
// jawab menyimpan hasilnya ke state applications (lewat useLocalStorage).

import { useState } from "react";
import type { Application, ApplicationStatus, WorkMode } from "../types";
import {
  attemptTransition,
  getValidNextStatuses,
  STATUS_LABELS,
  type TransitionFormData,
} from "../utils/stateMachine";
import { InterviewPrepTimer } from "./InterviewPrepTimer";

interface ApplicationDetailProps {
  application: Application;
  onUpdate: (next: Application) => void;
  onClose?: () => void;
}

type Tab = "status" | "interview-prep";

export function ApplicationDetail({ application, onUpdate, onClose }: ApplicationDetailProps) {
  const [activeTab, setActiveTab] = useState<Tab>("status");
  const [selectedTarget, setSelectedTarget] = useState<ApplicationStatus | null>(null);
  const [formData, setFormData] = useState<Partial<TransitionFormData>>({});
  const [transitionError, setTransitionError] = useState<string | null>(null);
  const [newChecklistText, setNewChecklistText] = useState("");
  const [manualNote, setManualNote] = useState("");

  const validNextStatuses = getValidNextStatuses(application.status);

  function pickTarget(target: ApplicationStatus) {
    setSelectedTarget(target);
    setTransitionError(null);
    setFormData({
      cvVersion: application.cvVersion ?? "",
      appliedDate: application.appliedDate ?? "",
      interviewDateTime: application.interviewDateTime ?? "",
      salaryOffer: application.salaryOffer,
      workMode: application.workMode,
    });
  }

  function confirmTransition() {
    if (!selectedTarget) return;

    const result = attemptTransition(application, selectedTarget, formData);
    if (!result.ok) {
      setTransitionError(result.reason);
      return;
    }

    const now = new Date().toISOString();
    const updated: Application = {
      ...application,
      status: selectedTarget,
      lastUpdatedAt: now,
      ...(selectedTarget === "APPLIED"
        ? { cvVersion: formData.cvVersion, appliedDate: formData.appliedDate }
        : {}),
      ...(selectedTarget === "INTERVIEW"
        ? { interviewDateTime: formData.interviewDateTime }
        : {}),
      ...(selectedTarget === "OFFER"
        ? {
            salaryOffer: formData.salaryOffer,
            workMode: (formData.workMode ?? application.workMode) as WorkMode,
          }
        : {}),
      activityLogs: [
        ...application.activityLogs,
        {
          id: crypto.randomUUID(),
          timestamp: now,
          message: `Status berubah: ${STATUS_LABELS[application.status]} -> ${STATUS_LABELS[selectedTarget]}`,
        },
      ],
    };

    onUpdate(updated);
    setSelectedTarget(null);
    setTransitionError(null);
  }

  function addChecklistItem() {
    const text = newChecklistText.trim();
    if (text === "") return;
    onUpdate({
      ...application,
      checklist: [
        ...application.checklist,
        { id: crypto.randomUUID(), text, done: false },
      ],
    });
    setNewChecklistText("");
  }

  function toggleChecklistItem(id: string) {
    onUpdate({
      ...application,
      checklist: application.checklist.map((item) =>
        item.id === id ? { ...item, done: !item.done } : item
      ),
    });
  }

  function removeChecklistItem(id: string) {
    onUpdate({
      ...application,
      checklist: application.checklist.filter((item) => item.id !== id),
    });
  }

  function addManualNote() {
    const text = manualNote.trim();
    if (text === "") return;
    onUpdate({
      ...application,
      activityLogs: [
        ...application.activityLogs,
        {
          id: crypto.randomUUID(),
          timestamp: new Date().toISOString(),
          message: `Catatan: ${text}`,
        },
      ],
    });
    setManualNote("");
  }

  const doneCount = application.checklist.filter((item) => item.done).length;
  const totalCount = application.checklist.length;
  const progressPercent = totalCount === 0 ? 0 : Math.round((doneCount / totalCount) * 100);

  return (
    <div className="application-detail">
      <div className="application-detail__header">
        <div>
          <h2>{application.role}</h2>
          <p>{application.company} &middot; {STATUS_LABELS[application.status]}</p>
        </div>
        {onClose && (
          <button type="button" onClick={onClose}>
            Tutup
          </button>
        )}
      </div>

      <div className="application-detail__tabs">
        <button
          type="button"
          className={activeTab === "status" ? "is-active" : ""}
          onClick={() => setActiveTab("status")}
        >
          Status & Checklist
        </button>
        <button
          type="button"
          className={activeTab === "interview-prep" ? "is-active" : ""}
          onClick={() => setActiveTab("interview-prep")}
        >
          Latihan Interview
        </button>
      </div>

      {activeTab === "status" && (
        <>
          <section className="application-detail__transition">
            <h3>Pindah Status</h3>
            {validNextStatuses.length === 0 ? (
              <p>Status ini final, tidak ada transisi lagi.</p>
            ) : (
              <div className="transition-options">
                {validNextStatuses.map((target) => (
                  <button
                    key={target}
                    type="button"
                    className={selectedTarget === target ? "is-active" : ""}
                    onClick={() => pickTarget(target)}
                  >
                    {STATUS_LABELS[target]}
                  </button>
                ))}
              </div>
            )}

            {selectedTarget === "APPLIED" && (
              <div className="transition-form">
                <label>
                  Versi CV
                  <input
                    type="text"
                    value={formData.cvVersion ?? ""}
                    onChange={(e) => setFormData((f) => ({ ...f, cvVersion: e.target.value }))}
                  />
                </label>
                <label>
                  Tanggal Melamar
                  <input
                    type="date"
                    value={formData.appliedDate ?? ""}
                    onChange={(e) => setFormData((f) => ({ ...f, appliedDate: e.target.value }))}
                  />
                </label>
              </div>
            )}

            {selectedTarget === "INTERVIEW" && (
              <div className="transition-form">
                <label>
                  Jadwal Interview
                  <input
                    type="datetime-local"
                    value={formData.interviewDateTime ?? ""}
                    onChange={(e) =>
                      setFormData((f) => ({ ...f, interviewDateTime: e.target.value }))
                    }
                  />
                </label>
              </div>
            )}

            {selectedTarget === "OFFER" && (
              <div className="transition-form">
                <label>
                  Gaji / Uang Saku (Rp)
                  <input
                    type="number"
                    min={1}
                    value={formData.salaryOffer ?? ""}
                    onChange={(e) =>
                      setFormData((f) => ({ ...f, salaryOffer: Number(e.target.value) }))
                    }
                  />
                </label>
                <label>
                  Mode Kerja
                  <select
                    value={formData.workMode ?? application.workMode}
                    onChange={(e) =>
                      setFormData((f) => ({ ...f, workMode: e.target.value as WorkMode }))
                    }
                  >
                    <option value="Remote">Remote</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="Onsite">Onsite</option>
                  </select>
                </label>
              </div>
            )}

            {selectedTarget && (
              <div className="transition-actions">
                <button type="button" onClick={confirmTransition}>
                  Konfirmasi Pindah ke {STATUS_LABELS[selectedTarget]}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTarget(null);
                    setTransitionError(null);
                  }}
                >
                  Batal
                </button>
              </div>
            )}

            {transitionError && <p className="error-text">{transitionError}</p>}
          </section>

          <section className="application-detail__checklist">
            <h3>
              Checklist Persiapan ({doneCount}/{totalCount})
            </h3>
            <div className="progress-bar">
              <div className="progress-bar__fill" style={{ width: `${progressPercent}%` }} />
            </div>
            <ul>
              {application.checklist.map((item) => (
                <li key={item.id}>
                  <label>
                    <input
                      type="checkbox"
                      checked={item.done}
                      onChange={() => toggleChecklistItem(item.id)}
                    />
                    <span className={item.done ? "is-done" : ""}>{item.text}</span>
                  </label>
                  <button type="button" onClick={() => removeChecklistItem(item.id)}>
                    Hapus
                  </button>
                </li>
              ))}
            </ul>
            <div className="checklist-add">
              <input
                type="text"
                placeholder="Tambah item checklist..."
                value={newChecklistText}
                onChange={(e) => setNewChecklistText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") addChecklistItem();
                }}
              />
              <button type="button" onClick={addChecklistItem}>
                Tambah
              </button>
            </div>
          </section>

          <section className="application-detail__activity-log">
            <h3>Riwayat Aktivitas</h3>
            <ul>
              {[...application.activityLogs]
                .slice()
                .reverse()
                .map((log) => (
                  <li key={log.id}>
                    <span className="activity-log__time">
                      {new Date(log.timestamp).toLocaleString("id-ID")}
                    </span>
                    <span>{log.message}</span>
                  </li>
                ))}
            </ul>
            <div className="activity-log-add">
              <input
                type="text"
                placeholder="Tambah catatan manual..."
                value={manualNote}
                onChange={(e) => setManualNote(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") addManualNote();
                }}
              />
              <button type="button" onClick={addManualNote}>
                Catat
              </button>
            </div>
          </section>
        </>
      )}

      {activeTab === "interview-prep" && <InterviewPrepTimer />}
    </div>
  );
}
