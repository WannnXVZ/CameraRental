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
    <header className="h-16 bg-[#061D33] border-b border-[#68899C]/35 px-6 flex items-center justify-between gap-4">
      <div>
        <h1 className="text-base font-bold text-[#F6F5EE] tracking-tight">{pageTitle}</h1>
        <p className="text-[11px] text-[#CED9D8] hidden sm:block">{pageSubtitle}</p>
      </div>

      <div className="flex items-center gap-3">
        {/* Health Check indicator */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#093552] border border-[#68899C]/35 text-[11px] font-medium text-[#10B981]">
          <Activity className="w-3.5 h-3.5 animate-pulse text-[#10B981]" />
          <span>API 200 OK &bull; Postgres 16</span>
        </div>

        {/* Live Operational Time */}
        <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#093552] border border-[#68899C]/35 text-[11px] font-mono-tabular text-[#CED9D8]">
          <Clock className="w-3.5 h-3.5 text-[#68899C]" />
          <span>
            {new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB
          </span>
        </div>

        {/* Refresh button */}
        <button
          onClick={onRefresh}
          disabled={isRefreshing}
          className="p-2 rounded-lg bg-[#093552] hover:bg-[#093552]/80 border border-[#68899C]/40 text-[#CED9D8] hover:text-[#F6F5EE] transition-colors"
          title="Segarkan Data"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-[#D90B1A]' : ''}`} />
        </button>
      </div>
    </header>
  );
};
