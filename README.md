# Aku Mw Magang

Praktikum Modul 5 Pemrograman Web (ET234305), Kelompok A01.
Frontend React 19 + TypeScript + Vite untuk mengelola proses lamaran magang.

## Pembagian Tugas

| Bagian | Nama | Lingkup |
| --- | --- | --- |
| A | Ryan Adya Purwanto | Fondasi project, tipe, Custom Hooks, service fetch, Fitur 1, 2, dan 7 |
| B | Dave | Fitur 3, 4, 5, dan 6, serta `utils/stateMachine.ts` |

## Cara Menjalankan

```
npm install
npm run dev
```

Buka alamat yang muncul di terminal, biasanya `http://localhost:5173`.

Pemeriksaan sebelum dikumpulkan:

```
npx tsc --noEmit
npm run build
```

## Tech Stack

- React 19 dan TypeScript dengan `strict: true`, tanpa tipe `any`
- Vite, template `react-ts`
- CSS murni, tanpa library UI

Tanpa library state management dan tanpa library form. Seluruh state, fetch,
form, timer, dan penyimpanan lokal memakai React Hooks bawaan serta Custom
Hooks buatan sendiri.

## Struktur Folder

```
docs/
  STATE-MACHINE.md     diagram dan tabel transisi status
  state-machine.png    gambar diagram
  state-machine.mmd    sumber diagram (Mermaid)
public/
  magang-fallback.json 15 lowongan magang tech Indonesia
src/
  types/               Application, JobListing, ChecklistItem, ActivityLog
  hooks/
    useLocalStorage.ts Custom Hook wajib
    useDebounce.ts     Custom Hook wajib
  utils/
    skillMatch.ts      rumus Match Score dan warna badge
    schedule.ts        deteksi bentrok jadwal dan Rawan Ghosting
    stateMachine.ts    aturan transisi status
    stats.ts           statistik dashboard dan skor Offer Comparator
    mapJob.ts          lowongan ke lamaran, dan cek anti-duplikat
  services/
    jobService.ts      Remotive API dan fallback lokal
  components/          komponen UI
  App.tsx              state utama dan navigasi tab
```

## Sumber Data

| Sumber | Alamat | Keterangan |
| --- | --- | --- |
| Utama | `https://remotive.com/api/remote-jobs?category=software-dev&limit=30` | Gratis, tanpa API key |
| Cadangan | `public/magang-fallback.json` | Dipakai lewat toggle sumber data atau saat API utama gagal |

Dataset cadangan tidak dilampirkan di soal, jadi file ini disusun sendiri
mengikuti format Remotive.

## Aturan Main yang Diterapkan

| Aturan | Letak di kode |
| --- | --- |
| Anti-duplikat company + role | `utils/mapJob.ts`, fungsi `sudahDilamar` |
| Transisi status ketat | `utils/stateMachine.ts`, lihat `docs/STATE-MACHINE.md` |
| Rawan Ghosting lebih dari 14 hari | `utils/schedule.ts`, fungsi `isRawanGhosting` |
| Bentrok interview kurang dari 60 menit | `utils/schedule.ts`, fungsi `cariBentrok` |
| Skill Match Score | `utils/skillMatch.ts`, fungsi `hitungSkillMatch` |
| Undo Delete 5 detik dengan `useRef` | `components/WarRoom.tsx` |
| Skor Offer Comparator 50/25/25 | `utils/stats.ts`, fungsi `hitungSkorOffer` |

Gaji pada Offer Comparator dinormalisasi terhadap gaji tertinggi di antara
dua offer yang sedang dibandingkan, jadi offer dengan gaji terbesar selalu
mendapat 50 poin penuh.

## Catatan

Diagram State Machine tidak dilampirkan di dokumen soal. Diagram di
`docs/STATE-MACHINE.md` diturunkan dari teks Aturan Main dan tabel Urutan
Testcase, lengkap dengan dasar setiap panahnya.
