import React from 'react';
import { X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function ToastStack() {
  const { toasts, dismissToast } = useStore();

  if (toasts.length === 0) return null;

  return (
    <div className="no-print fixed bottom-5 right-5 z-50 flex max-w-sm flex-col gap-3">
      {toasts.map((toast) => {
        const borderClass =
          toast.type === 'warning'
            ? 'border-amber-300'
            : toast.type === 'info'
              ? 'border-[#DECDE6]'
              : 'border-emerald-300';

        return (
          <div
            key={toast.id}
            className={`flex items-start gap-3 rounded-2xl border ${borderClass} bg-white/95 p-3.5 text-[#1C1821] shadow-lg backdrop-blur-md`}
          >
            <img
              src="/images/logo/logo_48x48.png"
              alt="Eropa Silver"
              className="h-9 w-9 shrink-0 rounded-lg border border-[#E8E2D9] bg-[#FAF8F5] p-1 object-contain"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-[#1C1821]">{toast.title}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#645D6E]">{toast.message}</p>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Tutup notifikasi"
              className="rounded-lg p-1 text-[#8C8398] transition hover:bg-[#F4F0EA] hover:text-[#1C1821]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
