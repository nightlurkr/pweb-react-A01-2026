// Bentuk 1 lowongan dari Remotive API maupun dari fallback lokal.
export interface JobListing {
  id: number;
  title: string;
  company_name: string;
  category: string;
  candidate_required_location: string;
  salary: string;
  tags: string[];
}
