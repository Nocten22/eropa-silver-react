import React from 'react';
import { ArrowUpRight } from 'lucide-react';

export default function KpiMiniCard({ icon: Icon, title, value, subtitle, onClick }) {
  return (
    <div
      onClick={onClick}
      className={`flex flex-col justify-between gap-4 rounded-2xl border border-[#E8E2D9] bg-white p-4 transition ${
        onClick ? 'cursor-pointer hover:border-[#C5B5CE] hover:shadow-xs' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F4ECF7] text-[#4A1259]">
            {Icon && <Icon className="h-3.5 w-3.5" />}
          </span>
          <span className="text-xs font-semibold leading-snug text-[#4A4354]">{title}</span>
        </div>
        {onClick && (
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#FAF8F5] text-[#645D6E]">
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        )}
      </div>

      <div className="flex flex-col gap-0.5">
        <span className="text-2xl font-bold tracking-tight tabular-nums text-[#1C1821]">{value}</span>
        <span className="text-xs font-medium text-[#645D6E]">{subtitle}</span>
      </div>
    </div>
  );
}
