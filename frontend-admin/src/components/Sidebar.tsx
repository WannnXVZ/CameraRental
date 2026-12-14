import React from 'react';
import {
  LayoutDashboard,
  CheckSquare,
  Camera,
  CalendarDays,
  Repeat,
  BarChart3,
  Settings,
  LogOut,
  ShieldCheck,
  Building,
} from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext';

interface SidebarProps {
  currentTab: string;
  onSelectTab: (tab: string) => void;
  pendingTasksCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentTab, onSelectTab, pendingTasksCount }) => {
  const { admin, logout } = useAdminAuth();

  const navigation = [
    { id: 'overview', label: 'Ringkasan KPI', icon: LayoutDashboard },
    {
      id: 'action-queue',
      label: 'Antrean Kerja Cepat',
      icon: CheckSquare,
      badge: pendingTasksCount > 0 ? pendingTasksCount : undefined,
    },
    { id: 'inventory', label: 'Inventaris & Unit Fisik', icon: Camera },
    { id: 'bookings', label: 'Manajemen Booking', icon: CalendarDays },
    { id: 'handover-returns', label: 'Serah Terima & Return', icon: Repeat },
    { id: 'reports', label: 'Laporan & Keuangan', icon: BarChart3 },
    { id: 'settings', label: 'Pengaturan Sistem', icon: Settings },
  ];

  return (
    <aside className="w-64 bg-[#061D33] border-r border-[#68899C]/35 flex flex-col shrink-0 min-h-screen text-[#CED9D8]">
      {/* Brand Header */}
      <div className="h-16 px-5 border-b border-[#68899C]/35 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#093552] border border-[#68899C]/40 flex items-center justify-center text-[#F6F5EE]">
            <Camera className="w-4 h-4" />
          </div>
          <div>
            <div className="font-extrabold text-[#F6F5EE] text-xs tracking-wider flex items-center gap-1.5">
              <span>CAMERA OPS</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#D90B1A]" />
            </div>
            <div className="text-[10px] text-[#CED9D8] uppercase font-mono tracking-widest">
              Admin Portal
            </div>
          </div>
        </div>

        <div className="text-[10px] px-2 py-0.5 rounded bg-[#10B981]/10 text-[#10B981] font-bold border border-[#10B981]/20">
          PROD
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <div className="text-[10px] font-bold text-[#68899C] px-3 py-1 uppercase tracking-wider">
          Menu Operasional
        </div>

        {navigation.map((item) => {
          const isActive = currentTab === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all text-left ${
                isActive
                  ? 'bg-[#D90B1A] text-[#F6F5EE] shadow-md shadow-[#D90B1A]/20 font-bold'
                  : 'text-[#CED9D8] hover:text-[#F6F5EE] hover:bg-[#093552]'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 ${isActive ? 'text-[#F6F5EE]' : 'text-[#68899C]'}`} />
                <span>{item.label}</span>
              </div>
              {item.badge !== undefined && (
                <span
                  className={`text-[10px] font-mono-tabular font-extrabold px-1.5 py-0.5 rounded-full ${
                    isActive ? 'bg-[#F6F5EE] text-[#D90B1A]' : 'bg-[#D90B1A] text-[#F6F5EE]'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Branch & User Footer */}
      <div className="p-3 border-t border-[#68899C]/35 space-y-2">
        <div className="p-2.5 rounded-xl bg-[#093552] border border-[#68899C]/35 space-y-1">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#F6F5EE]">
            <Building className="w-3.5 h-3.5 text-[#68899C]" />
            <span className="truncate">{admin?.assigned_counter || 'Counter Toko'}</span>
          </div>
          <div className="text-[10px] text-[#CED9D8] flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-[#10B981]" />
            <span>Staff Verifikasi Aktif</span>
          </div>
        </div>

        <div className="flex items-center justify-between px-2 pt-1">
          <div className="min-w-0">
            <div className="text-xs font-bold text-[#F6F5EE] truncate">{admin?.name}</div>
            <div className="text-[10px] text-[#CED9D8]/80 truncate">{admin?.email}</div>
          </div>
          <button
            onClick={logout}
            className="p-1.5 rounded-lg text-[#EF4444] hover:bg-[#EF4444]/10 transition-colors"
            title="Keluar dari Portal Admin"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};
