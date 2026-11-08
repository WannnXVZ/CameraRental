import React from 'react';
import { Activity, RefreshCw, Clock } from 'lucide-react';

interface TopHeaderProps {
  pageTitle: string;
  pageSubtitle: string;
  onRefresh: () => void;
  isRefreshing?: boolean;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  pageTitle,
  pageSubtitle,
  onRefresh,
  isRefreshing,
}) => {
  return (
    <header className="h-16 bg-[#0F1115] border-b border-[#23272F] px-6 flex items-center justify-between gap-4">
      <div>
        <h1 className="text-base font-bold text-white tracking-tight">{pageTitle}</h1>
        <p className="text-[11px] text-[#9CA3AF] hidden sm:block">{pageSubtitle}</p>
      </div>

      <div className="flex items-center gap-3">
        {/* Health Check indicator */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#14171D] border border-[#23272F] text-[11px] font-medium text-[#10B981]">
          <Activity className="w-3.5 h-3.5 animate-pulse text-[#10B981]" />
          <span>API 200 OK &bull; Postgres 16</span>
        </div>

        {/* Live Operational Time */}
        <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#14171D] border border-[#23272F] text-[11px] font-mono-tabular text-[#D1D5DB]">
          <Clock className="w-3.5 h-3.5 text-[#E85D04]" />
          <span>
            {new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB
          </span>
        </div>

        {/* Refresh button */}
        <button
          onClick={onRefresh}
          disabled={isRefreshing}
          className="p-2 rounded-lg bg-[#181B20] hover:bg-[#20252E] border border-[#2A2F3A] text-[#D1D5DB] hover:text-white transition-colors"
          title="Segarkan Data"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-[#E85D04]' : ''}`} />
        </button>
      </div>
    </header>
  );
};
