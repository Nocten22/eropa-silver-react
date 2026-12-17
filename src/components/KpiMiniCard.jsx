import React from 'react';
import { ArrowUpRight } from 'lucide-react';

export default function KpiMiniCard({ icon: Icon, title, value, subtitle, onClick }) {
  return (
    <div
      onClick={onClick}
      className={`kpi-corner-glow flex flex-col justify-between gap-4 rounded-2xl border border-[#2E2A40] p-4 transition ${
        onClick ? 'cursor-pointer hover:border-[#AB47BC]/70' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#2A263C] text-[#E1BEE7]">
            {Icon && <Icon className="h-3.5 w-3.5" />}
          </span>
          <span className="text-xs font-semibold leading-snug text-[#F8F7FC]">{title}</span>
        </div>
        {onClick && (
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#252233] text-[#CE93D8]">
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        )}
      </div>

      <div className="flex flex-col gap-1">
        <span className="text-2xl font-bold tracking-tight text-white">{value}</span>
        <span className="text-xs font-medium text-[#34D399]">{subtitle}</span>
      </div>
    </div>
  );
}
