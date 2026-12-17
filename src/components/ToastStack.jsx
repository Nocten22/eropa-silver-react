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
            ? 'border-amber-400/50'
            : toast.type === 'info'
              ? 'border-[#CE93D8]/50'
              : 'border-[#AB47BC]/70';

        return (
          <div
            key={toast.id}
            className={`flex items-start gap-3 rounded-2xl border ${borderClass} bg-[#1D1B27]/95 p-3.5 text-[#F8F7FC] shadow-2xl backdrop-blur-md`}
          >
            <img
              src="/images/logo/logo_48x48.png"
              alt="Eropa Silver"
              className="h-9 w-9 shrink-0 rounded-lg object-contain"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-[#E1BEE7]">{toast.title}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#A7A0BA]">{toast.message}</p>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Tutup notifikasi"
              className="rounded-lg p-1 text-[#A7A0BA] transition hover:bg-[#252233] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
