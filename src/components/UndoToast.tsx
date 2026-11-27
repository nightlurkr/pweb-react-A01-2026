// src/components/UndoToast.tsx
//
// Fitur 6 (UI): toast "Undo" yang muncul 5 detik setelah hapus lamaran.
// Logic timer-nya ada di hooks/useUndoDelete.ts (useRef based), komponen ini
// murni presentational.

import type { Application } from "../types";

interface UndoToastProps {
  pendingApplication: Application | null;
  onUndo: () => void;
}

export function UndoToast({ pendingApplication, onUndo }: UndoToastProps) {
  if (!pendingApplication) return null;

  return (
    <div className="undo-toast" role="status">
      <span>
        Lamaran <strong>{pendingApplication.company} — {pendingApplication.role}</strong> dihapus.
      </span>
      <button type="button" onClick={onUndo}>
        Undo
      </button>
    </div>
  );
}
