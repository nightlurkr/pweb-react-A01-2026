import { useState } from "react";

interface SkillProfileProps {
  skills: string[];
  onChange: (skills: string[]) => void;
}

export function SkillProfile({ skills, onChange }: SkillProfileProps) {
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);

  const tambah = (e: React.FormEvent) => {
    e.preventDefault();
    const bersih = draft.trim();

    if (bersih === "") {
      setError("Skill tidak boleh kosong");
      return;
    }
    // Tolak duplikat, tidak peduli huruf besar kecil.
    if (skills.some((s) => s.toLowerCase() === bersih.toLowerCase())) {
      setError(`"${bersih}" sudah ada di daftar skill`);
      return;
    }

    onChange([...skills, bersih]);
    setDraft("");
    setError(null);
  };

  const hapus = (skill: string) => {
    onChange(skills.filter((s) => s !== skill));
  };

  return (
    <section className="card">
      <h2>Profil Skill Kapten</h2>
      <p className="petunjuk">
        Skill ini dipakai untuk menghitung Match Score setiap lowongan.
      </p>

      <form className="baris" onSubmit={tambah}>
        <input
          value={draft}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDraft(e.target.value)}
          placeholder="Tambah skill, misal Docker"
          aria-label="Tambah skill"
        />
        <button type="submit">Tambah</button>
      </form>

      {error !== null && <p className="error">{error}</p>}

      {skills.length === 0 ? (
        <p className="kosong">Belum ada skill. Tambahkan minimal satu.</p>
      ) : (
        <ul className="chips">
          {skills.map((skill) => (
            <li key={skill} className="chip">
              {skill}
              <button
                type="button"
                className="chip-hapus"
                onClick={() => hapus(skill)}
                aria-label={`Hapus skill ${skill}`}
              >
                x
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
