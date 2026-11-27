// src/components/InterviewPrepTimer.tsx
//
// Fitur 5: Interview Prep Timer
//   - Minimal 5 pertanyaan latihan interview magang IT.
//   - Countdown 02:00 per soal, Start/Pause, Reset, Soal Berikutnya.
//   - WAJIB cleanup: useEffect return () => clearInterval(...) supaya timer
//     berhenti bersih saat panel unmount, dan tidak "ngebut" 2x kalau dibuka
//     tutup berkali-kali (hanya boleh ada 1 interval aktif).

import { useEffect, useRef, useState } from "react";

const QUESTIONS: string[] = [
  "Ceritakan tentang diri Anda dan kenapa tertarik posisi magang ini.",
  "Apa proyek React/TypeScript yang paling membanggakan untuk Anda, dan kenapa?",
  "Bagaimana cara Anda melakukan debugging saat aplikasi React tiba-tiba crash?",
  "Jelaskan perbedaan antara state dan props di React.",
  "Bagaimana Anda mengatur waktu kalau diberi deadline yang ketat dan requirement berubah?",
  "Apa yang akan Anda lakukan kalau tidak tahu jawaban pertanyaan teknis saat interview?",
];

const START_SECONDS = 2 * 60; // 02:00

function formatTime(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, "0");
  const seconds = (totalSeconds % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
}

export function InterviewPrepTimer() {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(START_SECONDS);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef<number | null>(null);

  // Satu-satunya tempat yang boleh start/stop interval browser.
  useEffect(() => {
    if (!isRunning) {
      return;
    }

    intervalRef.current = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(intervalRef.current ?? undefined);
          intervalRef.current = null;
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // cleanup WAJIB: dipanggil saat isRunning berubah jadi false, saat
    // komponen unmount (panel ditutup), atau sebelum efek berikutnya jalan.
    // Ini yang mencegah dobel interval / detik "ngebut" saat panel
    // dibuka-tutup berkali-kali.
    return () => {
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isRunning]);

  const handleStartPause = () => setIsRunning((prev) => !prev);

  const handleReset = () => {
    setIsRunning(false);
    setSecondsLeft(START_SECONDS);
  };

  const handleNextQuestion = () => {
    setIsRunning(false);
    setSecondsLeft(START_SECONDS);
    setQuestionIndex((prev) => (prev + 1) % QUESTIONS.length);
  };

  return (
    <div className="interview-prep-timer">
      <div className="prep-timer__header">
        <span>
          Soal {questionIndex + 1} / {QUESTIONS.length}
        </span>
        <span className={`prep-timer__clock${secondsLeft === 0 ? " prep-timer__clock--done" : ""}`}>
          {formatTime(secondsLeft)}
        </span>
      </div>

      <p className="prep-timer__question">{QUESTIONS[questionIndex]}</p>

      {secondsLeft === 0 && (
        <p className="prep-timer__notice">Waktu habis — lanjut ke soal berikutnya.</p>
      )}

      <div className="prep-timer__actions">
        <button type="button" onClick={handleStartPause} disabled={secondsLeft === 0}>
          {isRunning ? "Pause" : "Start"}
        </button>
        <button type="button" onClick={handleReset}>
          Reset
        </button>
        <button type="button" onClick={handleNextQuestion}>
          Soal Berikutnya
        </button>
      </div>
    </div>
  );
}
