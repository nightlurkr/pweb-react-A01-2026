# Diagram State Machine Lamaran

Soal menyebut "Diagram State Machine" tetapi gambarnya tidak dilampirkan di
dokumen soal maupun di Discord. Diagram di bawah ini diturunkan dari teks
Aturan Main dan tabel Urutan Testcase.

![Diagram State Machine](./state-machine.png)

Sumber diagram ada di `state-machine.mmd` (Mermaid), jadi bisa diubah tanpa
menggambar ulang.

## Tabel Transisi

| Dari | Boleh ke | Dasar di soal |
| --- | --- | --- |
| WISHLIST | APPLIED | Testcase 5: WISHLIST ke APPLIED, dan WISHLIST tidak bisa langsung ke OFFER |
| APPLIED | SCREENING, GHOSTED, REJECTED | Testcase 5, dan aturan Rawan Ghosting berlaku di APPLIED |
| SCREENING | INTERVIEW, GHOSTED, REJECTED | Testcase 5, dan aturan Rawan Ghosting berlaku di SCREENING |
| INTERVIEW | OFFER, REJECTED | Alur normal, OFFER butuh syarat salaryOffer |
| GHOSTED | SCREENING | Aturan: "Khusus GHOSTED boleh kembali ke SCREENING" |
| OFFER | tidak ada | Aturan: "OFFER dan REJECTED bersifat final" |
| REJECTED | tidak ada | Aturan: "OFFER dan REJECTED bersifat final" |

## Syarat Pindah Status

| Tujuan | Field wajib terisi |
| --- | --- |
| APPLIED | `cvVersion` dan `appliedDate` |
| INTERVIEW | `interviewDateTime` |
| OFFER | `salaryOffer > 0` dan `workMode` |

## Keputusan yang Diambil Sendiri

WISHLIST tidak bisa langsung ke REJECTED. Alasannya, lamaran yang belum
dikirim belum bisa ditolak. Kalau asisten berpendapat lain, perubahannya
cukup satu baris di `src/utils/stateMachine.ts`.
