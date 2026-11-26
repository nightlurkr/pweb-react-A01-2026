import type { JobListing } from "../types";
import { hitungSkillMatch } from "../utils/skillMatch";
import { MatchBadge } from "./MatchBadge";

interface JobCardProps {
  job: JobListing;
  kaptenSkills: string[];
  sudahDilamar: boolean;
  onSimpan: (job: JobListing) => void;
}

export function JobCard({ job, kaptenSkills, sudahDilamar, onSimpan }: JobCardProps) {
  // Derived state: dihitung ulang setiap render, tidak disimpan di useState.
  const match = hitungSkillMatch(job.tags, kaptenSkills);

  return (
    <article className="card job">
      <header className="job-head">
        <div>
          <h3>{job.title}</h3>
          <p className="perusahaan">
            {job.company_name} &middot; {job.candidate_required_location}
          </p>
        </div>
        <MatchBadge percent={match.percent} />
      </header>

      <ul className="chips kecil">
        {match.matched.map((skill) => (
          <li key={skill} className="chip cocok">
            {skill}
          </li>
        ))}
        {match.missing.map((skill) => (
          <li key={skill} className="chip hilang">
            {skill}
          </li>
        ))}
      </ul>

      {match.missing.length > 0 && (
        <p className="petunjuk">Skill yang belum dikuasai: {match.missing.join(", ")}</p>
      )}

      <footer className="job-foot">
        <span className="gaji">{job.salary === "" ? "Gaji tidak disebutkan" : job.salary}</span>
        <button type="button" disabled={sudahDilamar} onClick={() => onSimpan(job)}>
          {sudahDilamar ? "Sudah Dilamar" : "Simpan ke Wishlist"}
        </button>
      </footer>
    </article>
  );
}
