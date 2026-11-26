import { useRef, useState } from "react";
import type { Application, ApplicationStatus, WorkMode } from "../types";
import { buatIdLamaran, sudahDilamar } from "../utils/mapJob";

interface ApplicationFormProps {
  applications: Application[];
  onTambah: (app: Application) => void;
}

type FieldError = "company" | "role" | "skills" | "cvVersion" | "appliedDate";

const MODE: WorkMode[] = ["Remote", "Hybrid", "Onsite"];

export function ApplicationForm({ applications, onTambah }: ApplicationFormProps) {
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [workMode, setWorkMode] = useState<WorkMode>("Remote");
  const [statusAwal, setStatusAwal] = useState<Extract<ApplicationStatus, "WISHLIST" | "APPLIED">>(
    "WISHLIST"
  );
  const [skills, setSkills] = useState("");
  const [cvVersion, setCvVersion] = useState("");
  const [appliedDate, setAppliedDate] = useState("");

  const [errors, setErrors] = useState<Partial<Record<FieldError, string>>>({});
  const [sukses, setSukses] = useState<string | null>(null);

  // useRef dipakai untuk memindahkan fokus ke input pertama yang bermasalah.
  const refs: Record<FieldError, React.RefObject<HTMLInputElement | null>> = {
    company: useRef<HTMLInputElement>(null),
    role: useRef<HTMLInputElement>(null),
    skills: useRef<HTMLInputElement>(null),
    cvVersion: useRef<HTMLInputElement>(null),
    appliedDate: useRef<HTMLInputElement>(null),
  };

  const reset = () => {
    setCompany("");
    setRole("");
    setWorkMode("Remote");
    setStatusAwal("WISHLIST");
    setSkills("");
    setCvVersion("");
    setAppliedDate("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSukses(null);

    const baru: Partial<Record<FieldError, string>> = {};
    const daftarSkill = skills
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s !== "");

    if (company.trim() === "") baru.company = "Nama perusahaan wajib diisi";
    if (role.trim() === "") baru.role = "Posisi wajib diisi";
    if (daftarSkill.length === 0) baru.skills = "Isi minimal satu skill, pisahkan dengan koma";

    if (statusAwal === "APPLIED") {
      if (cvVersion.trim() === "") baru.cvVersion = "Versi CV wajib diisi untuk status APPLIED";
      if (appliedDate === "") baru.appliedDate = "Tanggal melamar wajib diisi untuk status APPLIED";
    }

    // Anti-duplikat hanya diperiksa kalau dua field kuncinya sudah terisi.
    if (baru.company === undefined && baru.role === undefined) {
      if (sudahDilamar(applications, company, role)) {
        baru.company = "Perusahaan dan posisi ini sudah ada di daftar lamaran";
      }
    }

    if (Object.keys(baru).length > 0) {
      setErrors(baru);
      // Urutan pemeriksaan menentukan input mana yang difokuskan lebih dulu.
      const urutan: FieldError[] = ["company", "role", "skills", "cvVersion", "appliedDate"];
      const pertama = urutan.find((f) => baru[f] !== undefined);
      if (pertama !== undefined) refs[pertama].current?.focus();
      return;
    }

    const sekarang = new Date().toISOString();
    const app: Application = {
      id: buatIdLamaran(),
      company: company.trim(),
      role: role.trim(),
      workMode,
      status: statusAwal,
      requiredSkills: daftarSkill,
      lastUpdatedAt: sekarang,
      checklist: [],
      activityLogs: [
        {
          id: crypto.randomUUID(),
          timestamp: sekarang,
          message: `Lamaran dibuat manual dengan status ${statusAwal}`,
        },
      ],
      ...(statusAwal === "APPLIED"
        ? { cvVersion: cvVersion.trim(), appliedDate }
        : {}),
    };

    onTambah(app);
    setErrors({});
    setSukses(`${app.role} di ${app.company} berhasil ditambahkan`);
    reset();
  };

  return (
    <section className="card">
      <h2>Tambah Lamaran Manual</h2>

      <form onSubmit={handleSubmit} noValidate>
        <label>
          Perusahaan
          <input
            ref={refs.company}
            value={company}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCompany(e.target.value)}
            placeholder="Misal: Nusantara Cloud"
          />
        </label>
        {errors.company !== undefined && <p className="error">{errors.company}</p>}

        <label>
          Posisi / Role
          <input
            ref={refs.role}
            value={role}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setRole(e.target.value)}
            placeholder="Misal: Frontend Intern"
          />
        </label>
        {errors.role !== undefined && <p className="error">{errors.role}</p>}

        <label>
          Mode Kerja
          <select
            value={workMode}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
              setWorkMode(e.target.value as WorkMode)
            }
          >
            {MODE.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </label>

        <label>
          Status Awal
          <select
            value={statusAwal}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
              setStatusAwal(e.target.value === "APPLIED" ? "APPLIED" : "WISHLIST")
            }
          >
            <option value="WISHLIST">WISHLIST</option>
            <option value="APPLIED">APPLIED</option>
          </select>
        </label>

        <label>
          Required Skills
          <input
            ref={refs.skills}
            value={skills}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSkills(e.target.value)}
            placeholder="React, TypeScript, CSS"
          />
        </label>
        {errors.skills !== undefined && <p className="error">{errors.skills}</p>}

        {statusAwal === "APPLIED" && (
          <>
            <label>
              Versi CV
              <input
                ref={refs.cvVersion}
                value={cvVersion}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCvVersion(e.target.value)}
                placeholder="Misal: CV-Frontend-v3"
              />
            </label>
            {errors.cvVersion !== undefined && <p className="error">{errors.cvVersion}</p>}

            <label>
              Tanggal Melamar
              <input
                ref={refs.appliedDate}
                type="date"
                value={appliedDate}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setAppliedDate(e.target.value)
                }
              />
            </label>
            {errors.appliedDate !== undefined && <p className="error">{errors.appliedDate}</p>}
          </>
        )}

        {sukses !== null && <p className="sukses">{sukses}</p>}

        <button type="submit">Tambah Lamaran</button>
      </form>
    </section>
  );
}
