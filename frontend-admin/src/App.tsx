import React, { useState, useEffect } from 'react';
import { AdminAuthProvider, useAdminAuth } from './context/AdminAuthContext';
import { Sidebar } from './components/Sidebar';
import { TopHeader } from './components/TopHeader';
import { PaymentVerificationModal } from './components/PaymentVerificationModal';
import { DocumentVerificationModal } from './components/DocumentVerificationModal';
import { ReturnInspectionModal } from './components/ReturnInspectionModal';
import { UnitSwapModal } from './components/UnitSwapModal';

import { DashboardOverviewPage } from './pages/DashboardOverviewPage';
import { ActionQueuePage } from './pages/ActionQueuePage';
import { InventoryPage } from './pages/InventoryPage';
import { BookingsManagementPage } from './pages/BookingsManagementPage';
import { HandoverReturnsPage } from './pages/HandoverReturnsPage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';
import { AdminLoginPage } from './pages/AdminLoginPage';

import type {
  DashboardMetrics,
  RevenueChartPoint,
  PopularCameraMetric,
  InventoryStatusBreakdown,
  Camera,
  Booking,
} from './types';
import {
  adminApi,
  initialMetrics,
  initialRevenueChart,
  initialPopularCameras,
  initialInventoryBreakdown,
  initialCameras,
  initialBookings,
} from './lib/api';

export const AdminDashboardShell: React.FC = () => {
  const { admin } = useAdminAuth();
  const [currentTab, setCurrentTab] = useState('overview');
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Data states
  const [metrics, setMetrics] = useState<DashboardMetrics>(initialMetrics);
  const [revenueChart, setRevenueChart] = useState<RevenueChartPoint[]>(initialRevenueChart);
  const [popularCameras, setPopularCameras] =
    useState<PopularCameraMetric[]>(initialPopularCameras);
  const [inventoryBreakdown, setInventoryBreakdown] =
    useState<InventoryStatusBreakdown[]>(initialInventoryBreakdown);
  const [cameras, setCameras] = useState<Camera[]>(initialCameras);
  const [bookings, setBookings] = useState<Booking[]>(initialBookings);

  // Modal target states
  const [paymentModalBooking, setPaymentModalBooking] = useState<Booking | null>(null);
  const [docModalBooking, setDocModalBooking] = useState<Booking | null>(null);
  const [inspectionModalBooking, setInspectionModalBooking] = useState<Booking | null>(null);
  const [swapModalBooking, setSwapModalBooking] = useState<Booking | null>(null);

  // URL Hash synchronization
  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash.replace('#', '');
      if (
        [
          'overview',
          'action-queue',
          'inventory',
          'bookings',
          'handover-returns',
          'reports',
          'settings',
        ].includes(hash)
      ) {
        setCurrentTab(hash);
      }
    };
    if (window.location.hash) {
      handleHash();
    }
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  const loadData = async () => {
    setIsRefreshing(true);
    try {
      const [m, rev, pop, inv, cams, bks] = await Promise.all([
        adminApi.getDashboardMetrics(),
        adminApi.getRevenueChart(),
        adminApi.getPopularCameras(),
        adminApi.getInventoryBreakdown(),
        adminApi.getCameras(),
        adminApi.getBookings(),
      ]);
      setMetrics(m);
      setRevenueChart(rev);
      setPopularCameras(pop);
      setInventoryBreakdown(inv);
      setCameras(cams);
      setBookings(bks);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    if (admin) {
      loadData();
    }
  }, [admin]);

  const handleSelectTab = (tab: string) => {
    setCurrentTab(tab);
    window.location.hash = tab;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!admin) {
    return <AdminLoginPage />;
  }

  // Action Queue calculations
  const pendingPayments = bookings.filter(
    (b) => b.status === 'pending_verification' && b.payment_proof
  );
  const pendingDocs = bookings.filter(
    (b) => b.guarantee_doc && b.guarantee_doc.verification_status === 'pending'
  );
  const todayStr = new Date().toISOString().slice(0, 10);
  const handoversToday = bookings.filter(
    (b) => b.status === 'confirmed' && b.start_date <= todayStr
  );
  const returnsToday = bookings.filter((b) => b.status === 'ongoing' && b.end_date <= todayStr);
  const totalActionTasks = pendingPayments.length + pendingDocs.length + returnsToday.length;

  const pageMeta = {
    overview: {
      title: 'Dashboard Ringkasan Operasional',
      subtitle: 'Indikator kinerja utama dan arus pendapatan rental',
    },
    'action-queue': {
      title: 'Antrean Kerja Cepat (Action Queue)',
      subtitle: 'Persetujuan bukti transfer, dokumen KTP, dan jadwal serah terima',
    },
    inventory: {
      title: 'Inventaris Kamera & Serial Unit',
      subtitle: 'Manajemen ketersediaan rak, nomor seri fisik, dan perawatan',
    },
    bookings: {
      title: 'Manajemen Seluruh Transaksi Booking',
      subtitle: 'Daftar pemesanan pelanggan dan pengaturan unit fisik',
    },
    'handover-returns': {
      title: 'Meja Serah-Terima & Pengembalian Unit',
      subtitle: 'Checklist uji sensor, serah terima, dan inspeksi pengembalian',
    },
    reports: {
      title: 'Laporan & Keuangan',
      subtitle: 'Ekspor rekapitulasi data transaksi, omset, dan utilisasi ke CSV',
    },
    settings: {
      title: 'Pengaturan Sistem Toko',
      subtitle: 'Parameter batas waktu pembayaran dan toleransi denda keterlambatan',
    },
  }[currentTab] || { title: 'Portal Operasional', subtitle: 'Camera Rental Indonesia' };

  return (
    <div className="min-h-screen bg-[#0B0D10] text-[#F3F4F6] flex font-sans">
      {/* Sidebar Navigation */}
      <Sidebar
        currentTab={currentTab}
        onSelectTab={handleSelectTab}
        pendingTasksCount={totalActionTasks}
      />

      {/* Main Content Pane */}
      <div className="flex-1 flex flex-col min-w-0">
        <TopHeader
          pageTitle={pageMeta.title}
          pageSubtitle={pageMeta.subtitle}
          onRefresh={loadData}
          isRefreshing={isRefreshing}
        />

        <main className="flex-1 overflow-y-auto">
          {currentTab === 'overview' && (
            <DashboardOverviewPage
              metrics={metrics}
              revenueChart={revenueChart}
              popularCameras={popularCameras}
              inventoryBreakdown={inventoryBreakdown}
              onGoToQueue={() => handleSelectTab('action-queue')}
              onGoToInventory={() => handleSelectTab('inventory')}
            />
          )}

          {currentTab === 'action-queue' && (
            <ActionQueuePage
              pendingPayments={pendingPayments}
              pendingDocuments={pendingDocs}
              handoversToday={handoversToday}
              returnsToday={returnsToday}
              onReviewPayment={(b) => setPaymentModalBooking(b)}
              onReviewDocument={(b) => setDocModalBooking(b)}
              onInspectReturn={(b) => setInspectionModalBooking(b)}
              onSelectBooking={() => handleSelectTab('bookings')}
            />
          )}

          {currentTab === 'inventory' && (
            <InventoryPage
              cameras={cameras}
              onUpdateUnitStatus={async (camId, unitId, status) => {
                await adminApi.updateUnitStatus(camId, unitId, status);
                await loadData();
              }}
              onAddUnit={async (camId, newUnit) => {
                await adminApi.addCameraUnit(camId, newUnit);
                await loadData();
              }}
            />
          )}

          {currentTab === 'bookings' && (
            <BookingsManagementPage
              bookings={bookings}
              cameras={cameras}
              onOpenPaymentModal={(b) => setPaymentModalBooking(b)}
              onOpenDocModal={(b) => setDocModalBooking(b)}
              onOpenSwapModal={(b) => setSwapModalBooking(b)}
              onOpenInspectionModal={(b) => setInspectionModalBooking(b)}
            />
          )}

          {currentTab === 'handover-returns' && (
            <HandoverReturnsPage
              bookings={bookings}
              onCompleteHandover={async (bookingId, notes) => {
                await adminApi.completeHandover(bookingId, notes);
                await loadData();
              }}
              onOpenInspectionModal={(b) => setInspectionModalBooking(b)}
            />
          )}

          {currentTab === 'reports' && <ReportsPage />}

          {currentTab === 'settings' && <SettingsPage />}
        </main>
      </div>

      {/* Verification & Inspection Modals */}
      {paymentModalBooking && (
        <PaymentVerificationModal
          booking={paymentModalBooking}
          isOpen={true}
          onClose={() => setPaymentModalBooking(null)}
          onVerify={async (approve, reason) => {
            await adminApi.verifyPayment(paymentModalBooking.id, approve, reason);
            await loadData();
          }}
        />
      )}

      {docModalBooking && (
        <DocumentVerificationModal
          booking={docModalBooking}
          isOpen={true}
          onClose={() => setDocModalBooking(null)}
          onVerify={async (approve, reason) => {
            await adminApi.verifyDocument(docModalBooking.id, approve, reason);
            await loadData();
          }}
        />
      )}

      {inspectionModalBooking && (
        <ReturnInspectionModal
          booking={inspectionModalBooking}
          isOpen={true}
          onClose={() => setInspectionModalBooking(null)}
          onCompleteReturn={async (condition, notes, penalty) => {
            await adminApi.inspectReturn(inspectionModalBooking.id, condition, notes, penalty);
            await loadData();
          }}
        />
      )}

      {swapModalBooking && (
        <UnitSwapModal
          booking={swapModalBooking}
          cameras={cameras}
          isOpen={true}
          onClose={() => setSwapModalBooking(null)}
          onSwapUnit={async (bId, itemId, newCode) => {
            await adminApi.swapUnit(bId, itemId, newCode);
            await loadData();
          }}
        />
      )}
    </div>
  );
};

export default function App() {
  return (
    <AdminAuthProvider>
      <AdminDashboardShell />
    </AdminAuthProvider>
  );
}
