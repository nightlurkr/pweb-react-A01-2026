import { useState } from "react";
import type { Application } from "../types";
import { hitungSkorOffer, formatRupiah } from "../utils/stats";

interface OfferComparatorProps {
  applications: Application[];
  kaptenSkills: string[];
}

export function OfferComparator({ applications, kaptenSkills }: OfferComparatorProps) {
  const offers = applications.filter((a) => a.status === "OFFER");

  const [idA, setIdA] = useState("");
  const [idB, setIdB] = useState("");

  if (offers.length < 2) {
    return (
      <section className="card">
        <h2>Bandingkan Offer Magang</h2>
        <p className="kosong">
          Perbandingan baru bisa dipakai kalau ada minimal 2 lamaran berstatus OFFER.
          Saat ini baru ada {offers.length}.
        </p>
      </section>
    );
  }

  // Kalau Kapten belum memilih, ambil dua offer pertama sebagai nilai awal.
  const pilihanA = offers.find((o) => o.id === idA) ?? offers[0];
  const pilihanB = offers.find((o) => o.id === idB) ?? offers.find((o) => o.id !== pilihanA?.id);

  if (pilihanA === undefined || pilihanB === undefined) return null;

  const gajiTertinggi = Math.max(pilihanA.salaryOffer ?? 0, pilihanB.salaryOffer ?? 0);
  const skorA = hitungSkorOffer(pilihanA, gajiTertinggi, kaptenSkills);
  const skorB = hitungSkorOffer(pilihanB, gajiTertinggi, kaptenSkills);
  const pemenang = skorA.total >= skorB.total ? pilihanA.id : pilihanB.id;

  const kolom = [
    { app: pilihanA, skor: skorA },
    { app: pilihanB, skor: skorB },
  ];

  return (
    <section>
      <div className="card">
        <h2>Bandingkan Offer Magang</h2>
        <p className="petunjuk">
          Bobot skor: Gaji 50%, Mode Kerja 25%, Kecocokan Skill 25%. Gaji dinormalisasi
          terhadap gaji tertinggi di antara dua offer yang dibandingkan.
        </p>

        <div className="baris bungkus">
          <label>
            Offer A
            <select
              value={pilihanA.id}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setIdA(e.target.value)}
            >
              {offers.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.company} - {o.role}
                </option>
              ))}
            </select>
          </label>

          <label>
            Offer B
            <select
              value={pilihanB.id}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setIdB(e.target.value)}
            >
              {offers.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.company} - {o.role}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="grid dua">
        {kolom.map(({ app, skor }) => (
          <article key={app.id} className="card">
            <header className="job-head">
              <div>
                <h3>{app.company}</h3>
                <p className="perusahaan">{app.role}</p>
              </div>
              {pemenang === app.id && <span className="badge rekomendasi">Rekomendasi Terbaik</span>}
            </header>

            <table className="banding">
              <tbody>
                <tr>
                  <th scope="row">Uang Saku / Bulan</th>
                  <td>{formatRupiah(app.salaryOffer ?? 0)}</td>
                  <td className="poin">{skor.skorGaji.toFixed(1)} / 50</td>
                </tr>
                <tr>
                  <th scope="row">Mode Kerja</th>
                  <td>{app.workMode}</td>
                  <td className="poin">{skor.skorMode.toFixed(1)} / 25</td>
                </tr>
                <tr>
                  <th scope="row">Kecocokan Skill</th>
                  <td>{skor.matchPercent}%</td>
                  <td className="poin">{skor.skorSkill.toFixed(1)} / 25</td>
                </tr>
              </tbody>
            </table>

            <p className="total-skor">
              Total Skor Berbobot <strong>{skor.total.toFixed(1)}</strong>
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
