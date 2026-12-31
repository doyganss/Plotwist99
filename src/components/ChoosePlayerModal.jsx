import React from 'react';
import { UserRound } from 'lucide-react';

/**
 * Modal pilih pemain (dipakai kartu "Rebutan Kursi" & "Pajak Langkah").
 */
export default function ChoosePlayerModal({ request, onPick }) {
  if (!request) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={request.title}
      className="fixed inset-0 z-[56] bg-[#130C4E]/80 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="w-full max-w-sm bg-white text-slate-900 rounded-2xl shadow-2xl overflow-hidden border-4 border-white">
        <div className="bg-[#F04438] text-white px-4 py-3">
          <h2 className="text-sm font-extrabold">{request.title}</h2>
          <p className="text-[11px] font-medium text-white/90 mt-0.5">{request.subtitle}</p>
        </div>
        <div className="p-3 space-y-2">
          {request.candidates.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => onPick(c.id)}
              className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border-2 border-slate-200 hover:border-[#4B3BFF] text-left transition cursor-pointer"
            >
              <span className="flex items-center gap-2 min-w-0">
                <span className="w-6 h-6 rounded-full border-2 border-white shadow flex items-center justify-center shrink-0" style={{ backgroundColor: c.color }}>
                  <UserRound className="w-3 h-3 text-white" />
                </span>
                <span className="text-sm font-extrabold truncate">{c.name}</span>
              </span>
              <span className="text-[11px] font-bold text-slate-500 shrink-0">
                {c.position <= 0 ? 'START' : `Petak ${c.position}`}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
