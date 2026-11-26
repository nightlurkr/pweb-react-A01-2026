import { useEffect, useMemo, useState } from "react";
import type { Application, JobListing } from "../types";
import { useDebounce } from "../hooks/useDebounce";
import { fetchRemotiveJobs, fetchFallbackJobs } from "../services/jobService";
import { hitungSkillMatch } from "../utils/skillMatch";
import { sudahDilamar as cekSudahDilamar } from "../utils/mapJob";
import { JobCard } from "./JobCard";

type Sumber = "remotive" | "lokal";
type Urutan = "match" | "judul";

interface JobExplorerProps {
  applications: Application[];
  kaptenSkills: string[];
  onSimpan: (job: JobListing) => void;
}

export function JobExplorer({ applications, kaptenSkills, onSimpan }: JobExplorerProps) {
  const [jobs, setJobs] = useState<JobListing[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [sumber, setSumber] = useState<Sumber>("remotive");
  const [percobaan, setPercobaan] = useState(0);

  const [keyword, setKeyword] = useState("");
  const [kategori, setKategori] = useState("semua");
  const [urutan, setUrutan] = useState<Urutan>("match");

  // Pencarian baru dijalankan 400ms setelah ketikan terakhir berhenti.
  const keywordTertunda = useDebounce(keyword, 400);

  useEffect(() => {
    // AbortController membatalkan request lama kalau sumber diganti
    // atau komponen dilepas sebelum response datang.
    const controller = new AbortController();

    const muat = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const hasil =
          sumber === "remotive"
            ? await fetchRemotiveJobs(controller.signal)
            : await fetchFallbackJobs(controller.signal);
        setJobs(hasil);
      } catch (err) {
        // Pembatalan bukan error yang perlu ditampilkan ke Kapten.
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Terjadi kesalahan tidak dikenal");
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    };

    void muat();
    return () => controller.abort();
  }, [sumber, percobaan]);

  const daftarKategori = useMemo(() => {
    const unik = new Set(jobs.map((j) => j.category));
    return ["semua", ...Array.from(unik).sort()];
  }, [jobs]);

  // Semua penyaringan dan pengurutan adalah derived state.
  const terlihat = useMemo(() => {
    const cari = keywordTertunda.trim().toLowerCase();

    const hasil = jobs.filter((job) => {
      const cocokKategori = kategori === "semua" || job.category === kategori;
      const cocokCari =
        cari === "" ||
        job.title.toLowerCase().includes(cari) ||
        job.company_name.toLowerCase().includes(cari) ||
        job.tags.some((t) => t.toLowerCase().includes(cari));
      return cocokKategori && cocokCari;
    });

    return [...hasil].sort((a, b) => {
      if (urutan === "judul") return a.title.localeCompare(b.title);
      const skorA = hitungSkillMatch(a.tags, kaptenSkills).percent;
      const skorB = hitungSkillMatch(b.tags, kaptenSkills).percent;
      return skorB - skorA;
    });
  }, [jobs, keywordTertunda, kategori, urutan, kaptenSkills]);

  return (
    <section>
      <div className="card">
        <h2>Eksplorasi Lowongan</h2>

        <div className="baris bungkus">
          <input
            value={keyword}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setKeyword(e.target.value)}
            placeholder="Cari posisi, perusahaan, atau skill"
            aria-label="Cari lowongan"
          />

          <select
            value={kategori}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setKategori(e.target.value)}
            aria-label="Filter kategori"
          >
            {daftarKategori.map((k) => (
              <option key={k} value={k}>
                {k === "semua" ? "Semua kategori" : k}
              </option>
            ))}
          </select>

          <select
            value={urutan}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
              setUrutan(e.target.value as Urutan)
            }
            aria-label="Urutkan"
          >
            <option value="match">Match tertinggi</option>
            <option value="judul">Judul A sampai Z</option>
          </select>
        </div>

        <fieldset className="sumber">
          <legend>Sumber data lowongan</legend>
          <label>
            <input
              type="radio"
              name="sumber"
              checked={sumber === "remotive"}
              onChange={() => setSumber("remotive")}
            />
            Remotive API
          </label>
          <label>
            <input
              type="radio"
              name="sumber"
              checked={sumber === "lokal"}
              onChange={() => setSumber("lokal")}
            />
            Dataset lokal
          </label>
        </fieldset>
      </div>

      {isLoading && <p className="status">Memuat lowongan...</p>}

      {!isLoading && error !== null && (
        <div className="card error-box">
          <p className="error">Gagal memuat lowongan: {error}</p>
          <div className="baris">
            <button type="button" onClick={() => setPercobaan((n) => n + 1)}>
              Coba Lagi
            </button>
            <button type="button" className="sekunder" onClick={() => setSumber("lokal")}>
              Pakai Fallback Lokal
            </button>
          </div>
        </div>
      )}

      {!isLoading && error === null && terlihat.length === 0 && (
        <p className="kosong">
          {jobs.length === 0
            ? "Tidak ada lowongan dari sumber ini."
            : "Tidak ada lowongan yang cocok dengan pencarian."}
        </p>
      )}

      <div className="grid">
        {!isLoading &&
          error === null &&
          terlihat.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              kaptenSkills={kaptenSkills}
              sudahDilamar={cekSudahDilamar(applications, job.company_name, job.title)}
              onSimpan={onSimpan}
            />
          ))}
      </div>
    </section>
  );
}
