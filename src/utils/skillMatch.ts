export interface SkillMatch {
  percent: number;
  matched: string[];
  missing: string[];
}

function normalize(skill: string): string {
  return skill.trim().toLowerCase();
}

/**
 * Menghitung kecocokan skill Kapten terhadap skill yang diminta lowongan.
 * Perbandingan tidak peduli huruf besar kecil.
 */
export function hitungSkillMatch(
  requiredSkills: string[],
  kaptenSkills: string[]
): SkillMatch {
  if (requiredSkills.length === 0) {
    return { percent: 0, matched: [], missing: [] };
  }

  const dimiliki = new Set(kaptenSkills.map(normalize));
  const matched: string[] = [];
  const missing: string[] = [];

  for (const skill of requiredSkills) {
    if (dimiliki.has(normalize(skill))) {
      matched.push(skill);
    } else {
      missing.push(skill);
    }
  }

  return {
    percent: Math.round((matched.length / requiredSkills.length) * 100),
    matched,
    missing,
  };
}

// Hijau >= 70, kuning 40 sampai 69, merah < 40.
export function warnaMatch(percent: number): "hijau" | "kuning" | "merah" {
  if (percent >= 70) return "hijau";
  if (percent >= 40) return "kuning";
  return "merah";
}
