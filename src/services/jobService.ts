import type { JobListing } from "../types";

const REMOTIVE_URL =
  "https://remotive.com/api/remote-jobs?category=software-dev&limit=30";
const FALLBACK_URL = "/magang-fallback.json";

// Remotive membungkus hasilnya di dalam properti jobs.
interface RemotiveResponse {
  jobs: unknown;
}

function isJobListing(value: unknown): value is JobListing {
  if (typeof value !== "object" || value === null) return false;
  const j = value as Record<string, unknown>;
  return (
    typeof j["id"] === "number" &&
    typeof j["title"] === "string" &&
    typeof j["company_name"] === "string" &&
    Array.isArray(j["tags"])
  );
}

// Membuang item yang bentuknya tidak sesuai, lalu merapikan field opsional.
function bersihkan(raw: unknown): JobListing[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(isJobListing).map((job) => ({
    id: job.id,
    title: job.title,
    company_name: job.company_name,
    category: job.category ?? "Software Development",
    candidate_required_location: job.candidate_required_location ?? "Remote",
    salary: job.salary ?? "",
    tags: job.tags.filter((t): t is string => typeof t === "string"),
  }));
}

async function ambilJson(url: string, signal: AbortSignal): Promise<unknown> {
  const res = await fetch(url, { signal });
  if (!res.ok) {
    throw new Error(`Gagal mengambil data (HTTP ${res.status})`);
  }
  return (await res.json()) as unknown;
}

/** Sumber utama: Remotive API. */
export async function fetchRemotiveJobs(signal: AbortSignal): Promise<JobListing[]> {
  const json = (await ambilJson(REMOTIVE_URL, signal)) as RemotiveResponse;
  return bersihkan(json.jobs);
}

/** Sumber cadangan: file lokal di folder public. */
export async function fetchFallbackJobs(signal: AbortSignal): Promise<JobListing[]> {
  const json = await ambilJson(FALLBACK_URL, signal);
  return bersihkan(json);
}
