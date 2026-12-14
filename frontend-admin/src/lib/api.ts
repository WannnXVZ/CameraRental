import type {
  DashboardMetrics,
  RevenueChartPoint,
  PopularCameraMetric,
  InventoryStatusBreakdown,
  Category,
  Camera,
  CameraUnit,
  Booking,
  SystemSettings,
} from '../types';

const API_BASE = '/api/v1/admin';

// In-Memory Seeded Data for Seamless Interactive Preview
export const initialMetrics: DashboardMetrics = {
  total_revenue_all_time: 54250000,
  total_revenue_this_month: 18450000,
  total_revenue_today: 1650000,
  active_rentals_count: 5,
  pending_payments_count: 2,
  pending_documents_count: 2,
  returns_due_today_count: 2,
  overdue_returns_count: 1,
  overall_unit_utilization_rate: 76.5,
};

export const initialRevenueChart: RevenueChartPoint[] = [
  { date: '2026-11-02', label: '02 Nov', revenue: 2100000, bookings_count: 4 },
  { date: '2026-11-03', label: '03 Nov', revenue: 1750000, bookings_count: 3 },
  { date: '2026-11-04', label: '04 Nov', revenue: 3200000, bookings_count: 6 },
  { date: '2026-11-05', label: '05 Nov', revenue: 2850000, bookings_count: 5 },
  { date: '2026-11-06', label: '06 Nov', revenue: 4100000, bookings_count: 7 },
  { date: '2026-11-07', label: '07 Nov', revenue: 3800000, bookings_count: 6 },
  { date: '2026-11-08', label: 'Hari Ini', revenue: 1650000, bookings_count: 3 },
];

export const initialPopularCameras: PopularCameraMetric[] = [
  {
    camera_id: 'cam-sony-a7iv',
    name: 'Sony Alpha A7 IV Body',
    brand: 'Sony',
    rentals_count: 28,
    revenue_generated: 14700000,
  },
  {
    camera_id: 'cam-canon-r5',
    name: 'Canon EOS R5 Mirrorless',
    brand: 'Canon',
    rentals_count: 19,
    revenue_generated: 13200000,
  },
  {
    camera_id: 'cam-sony-fx3',
    name: 'Sony FX3 Cinema Line',
    brand: 'Sony',
    rentals_count: 14,
    revenue_generated: 11900000,
  },
  {
    camera_id: 'cam-canon-rf-70-200',
    name: 'Canon RF 70-200mm f/2.8L',
    brand: 'Canon',
    rentals_count: 22,
    revenue_generated: 7040000,
  },
  {
    camera_id: 'cam-sony-fe-24-70',
    name: 'Sony FE 24-70mm f/2.8 GM II',
    brand: 'Sony',
    rentals_count: 25,
    revenue_generated: 7000000,
  },
];

export const initialInventoryBreakdown: InventoryStatusBreakdown[] = [
  { status: 'available', label: 'Tersedia di Rak', count: 14, color: '#10B981' },
  { status: 'in_use', label: 'Sedang Disewa', count: 6, color: '#D90B1A' },
  { status: 'booked', label: 'Terkunci Jadwal', count: 3, color: '#68899C' },
  { status: 'maintenance', label: 'Perawatan / QC', count: 2, color: '#F59E0B' },
  { status: 'retired', label: 'Non-Aktif', count: 1, color: '#CED9D8' },
];

export const initialCategories: Category[] = [
  { id: 'cat-mirrorless', name: 'Kamera Mirrorless', slug: 'mirrorless', cameras_count: 3 },
  { id: 'cat-dslr', name: 'Kamera DSLR', slug: 'dslr', cameras_count: 2 },
  { id: 'cat-cinema', name: 'Kamera Sinema', slug: 'cinema', cameras_count: 2 },
  { id: 'cat-lenses', name: 'Lensa', slug: 'lensa', cameras_count: 3 },
  { id: 'cat-accessories', name: 'Audio, Lighting & Grip', slug: 'aksesoris', cameras_count: 3 },
];

export const initialCameras: Camera[] = [
  {
    id: 'cam-sony-a7iv',
    category_id: 'cat-mirrorless',
    category_name: 'Kamera Mirrorless',
    name: 'Sony Alpha A7 IV Body',
    slug: 'sony-alpha-a7-iv',
    brand: 'Sony',
    daily_price: 350000,
    replacement_value: 36000000,
    is_active: true,
    total_units: 4,
    available_units_count: 3,
    units: [
      {
        id: 'u-sny-01',
        camera_id: 'cam-sony-a7iv',
        unit_code: 'CAM-SNY-A7M4-01',
        serial_number: 'SN-4029112',
        status: 'available',
        shutter_count: 8420,
        condition_notes: 'Mulus, sensor steril',
      },
      {
        id: 'u-sny-02',
        camera_id: 'cam-sony-a7iv',
        unit_code: 'CAM-SNY-A7M4-02',
        serial_number: 'SN-4029113',
        status: 'in_use',
        shutter_count: 4210,
        condition_notes: 'Sedang disewa oleh Budi Pratama (BK-202611-7892)',
      },
      {
        id: 'u-sny-03',
        camera_id: 'cam-sony-a7iv',
        unit_code: 'CAM-SNY-A7M4-03',
        serial_number: 'SN-4029114',
        status: 'available',
        shutter_count: 6150,
        condition_notes: 'Siap sewa di rak Senayan',
      },
      {
        id: 'u-sny-04',
        camera_id: 'cam-sony-a7iv',
        unit_code: 'CAM-SNY-A7M4-04',
        serial_number: 'SN-4029115',
        status: 'maintenance',
        shutter_count: 28900,
        condition_notes: 'Pembersihan sensor rutin & kalibrasi mount',
      },
    ],
  },
  {
    id: 'cam-canon-r5',
    category_id: 'cat-mirrorless',
    category_name: 'Kamera Mirrorless',
    name: 'Canon EOS R5 Mirrorless',
    slug: 'canon-eos-r5',
    brand: 'Canon',
    daily_price: 550000,
    replacement_value: 58000000,
    is_active: true,
    total_units: 3,
    available_units_count: 2,
    units: [
      {
        id: 'u-can-01',
        camera_id: 'cam-canon-r5',
        unit_code: 'CAM-CAN-EOSR5-01',
        serial_number: 'SN-882103',
        status: 'available',
        shutter_count: 5120,
        condition_notes: 'Kondisi 98% like new',
      },
      {
        id: 'u-can-02',
        camera_id: 'cam-canon-r5',
        unit_code: 'CAM-CAN-EOSR5-02',
        serial_number: 'SN-882104',
        status: 'booked',
        shutter_count: 7300,
        condition_notes: 'Terkunci booking BK-202611-4410',
      },
      {
        id: 'u-can-03',
        camera_id: 'cam-canon-r5',
        unit_code: 'CAM-CAN-EOSR5-03',
        serial_number: 'SN-882105',
        status: 'available',
        shutter_count: 9400,
        condition_notes: 'Bodi terpasang cage smallrig',
      },
    ],
  },
  {
    id: 'cam-sony-fx3',
    category_id: 'cat-cinema',
    category_name: 'Kamera Sinema',
    name: 'Sony FX3 Cinema Line',
    slug: 'sony-fx3-cinema',
    brand: 'Sony',
    daily_price: 850000,
    replacement_value: 65000000,
    is_active: true,
    total_units: 2,
    available_units_count: 1,
    units: [
      {
        id: 'u-fx3-01',
        camera_id: 'cam-sony-fx3',
        unit_code: 'CAM-SNY-FX3-01',
        serial_number: 'SN-190288',
        status: 'in_use',
        shutter_count: 3200,
        condition_notes: 'Handle audio XLR terpasang',
      },
      {
        id: 'u-fx3-02',
        camera_id: 'cam-sony-fx3',
        unit_code: 'CAM-SNY-FX3-02',
        serial_number: 'SN-190289',
        status: 'available',
        shutter_count: 1800,
        condition_notes: 'Unit prima komersial',
      },
    ],
  },
];

export const initialBookings: Booking[] = [
  {
    id: 'bk-demo-01',
    booking_code: 'BK-202611-7892',
    status: 'ongoing',
    fulfillment_method: 'pickup',
    customer_name: 'Budi Pratama',
    customer_email: 'budi.pratama@example.com',
    customer_phone: '081289123456',
    rental_subtotal: 700000,
    delivery_fee: 0,
    total_amount: 700000,
    start_date: '2026-11-07',
    end_date: '2026-11-09',
    expires_at: '2026-11-09T21:00:00Z',
    created_at: '2026-11-06T14:20:00Z',
    payment_proof: {
      id: 'proof-1',
      booking_id: 'bk-demo-01',
      transfer_amount: 700000,
      transfer_date: '2026-11-06',
      sender_name: 'Budi Pratama',
      sender_bank: 'BCA',
      proof_file_url:
        'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=800&q=80',
      review_status: 'accepted',
    },
    guarantee_doc: {
      id: 'doc-1',
      booking_id: 'bk-demo-01',
      customer_name: 'Budi Pratama',
      document_type: 'KTP Asli',
      document_number: '3174052309920003',
      document_file_url:
        'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=800&q=80',
      verification_status: 'verified',
    },
    items: [
      {
        id: 'it-1',
        camera_id: 'cam-sony-a7iv',
        camera_name_snapshot: 'Sony Alpha A7 IV Body',
        daily_price_snapshot: 350000,
        quantity: 1,
        start_date: '2026-11-07',
        end_date: '2026-11-09',
        total_days: 3,
        subtotal: 700000,
        item_units: [
          {
            id: 'unit-item-1',
            camera_unit_id: 'u-sny-02',
            unit_code_snapshot: 'CAM-SNY-A7M4-02',
            handed_over_at: '2026-11-07T09:30:00Z',
            handover_notes: 'Bodi mulus, sensor steril, 2 baterai 100%, SD Card 128GB terpasang',
          },
        ],
      },
    ],
  },
  {
    id: 'bk-demo-02',
    booking_code: 'BK-202611-4410',
    status: 'pending_verification',
    fulfillment_method: 'delivery',
    customer_name: 'Sarah Amanda',
    customer_email: 'sarah.amanda@production.com',
    customer_phone: '081398223311',
    delivery_address_snapshot: {
      label: 'Studio Kreatif Kebayoran',
      full_address: 'Jl. Gandaria Tengah III No. 12, RT 04 / RW 02, Kramat Pela',
      city: 'Jakarta Selatan',
    },
    rental_subtotal: 1100000,
    delivery_fee: 50000,
    total_amount: 1150000,
    start_date: '2026-11-09',
    end_date: '2026-11-10',
    expires_at: '2026-11-08T18:00:00Z',
    created_at: '2026-11-08T10:15:00Z',
    payment_proof: {
      id: 'proof-2',
      booking_id: 'bk-demo-02',
      transfer_amount: 1150000,
      transfer_date: '2026-11-08',
      sender_name: 'Sarah Amanda Production',
      sender_bank: 'Mandiri',
      proof_file_url:
        'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=800&q=80',
      review_status: 'pending',
    },
    guarantee_doc: {
      id: 'doc-2',
      booking_id: 'bk-demo-02',
      customer_name: 'Sarah Amanda',
      document_type: 'KTP Asli',
      document_number: '3171094408940001',
      document_file_url:
        'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=800&q=80',
      verification_status: 'pending',
    },
    items: [
      {
        id: 'it-2',
        camera_id: 'cam-canon-r5',
        camera_name_snapshot: 'Canon EOS R5 Mirrorless',
        daily_price_snapshot: 550000,
        quantity: 1,
        start_date: '2026-11-09',
        end_date: '2026-11-10',
        total_days: 2,
        subtotal: 1100000,
        item_units: [
          {
            id: 'unit-item-2',
            camera_unit_id: 'u-can-02',
            unit_code_snapshot: 'CAM-CAN-EOSR5-02',
          },
        ],
      },
    ],
  },
  {
    id: 'bk-demo-03',
    booking_code: 'BK-202611-1029',
    status: 'ongoing',
    fulfillment_method: 'pickup',
    customer_name: 'Reza Fahlevi',
    customer_email: 'reza.f@gmail.com',
    customer_phone: '0811827391',
    rental_subtotal: 850000,
    delivery_fee: 0,
    total_amount: 850000,
    start_date: '2026-11-06',
    end_date: '2026-11-08', // Due today!
    expires_at: '2026-11-08T18:00:00Z',
    created_at: '2026-11-05T11:00:00Z',
    items: [
      {
        id: 'it-3',
        camera_id: 'cam-sony-fx3',
        camera_name_snapshot: 'Sony FX3 Cinema Line',
        daily_price_snapshot: 850000,
        quantity: 1,
        start_date: '2026-11-06',
        end_date: '2026-11-08',
        total_days: 2,
        subtotal: 850000,
        item_units: [
          {
            id: 'unit-item-3',
            camera_unit_id: 'u-fx3-01',
            unit_code_snapshot: 'CAM-SNY-FX3-01',
            handed_over_at: '2026-11-06T10:00:00Z',
            handover_notes: 'XLR handle terpasang, 2 baterai NP-FZ100 full',
          },
        ],
      },
    ],
  },
];

export const initialSettings: SystemSettings = {
  store_name: 'PT Camera Rental Indonesia',
  store_address: 'Jl. Senayan Raya No. 45, Kebayoran Baru, Jakarta Selatan',
  operating_hours_start: '08:00',
  operating_hours_end: '21:00',
  payment_timeout_minutes: 180, // 3 hours
  overdue_grace_minutes: 60, // 1 hour
  late_penalty_hourly_percentage: 10,
  damage_compensation_base_rate: 100,
};

// Admin API Object
export const adminApi = {
  // Metrics & Dashboard
  async getDashboardMetrics(): Promise<DashboardMetrics> {
    try {
      const res = await fetch(`${API_BASE}/dashboard/metrics`);
      if (res.ok) {
        const json = await res.json();
        return json.data;
      }
    } catch {}
    return initialMetrics;
  },

  async getRevenueChart(): Promise<RevenueChartPoint[]> {
    try {
      const res = await fetch(`${API_BASE}/dashboard/revenue-chart`);
      if (res.ok) {
        const json = await res.json();
        return json.data;
      }
    } catch {}
    return initialRevenueChart;
  },

  async getPopularCameras(): Promise<PopularCameraMetric[]> {
    try {
      const res = await fetch(`${API_BASE}/dashboard/popular-cameras`);
      if (res.ok) {
        const json = await res.json();
        return json.data;
      }
    } catch {}
    return initialPopularCameras;
  },

  async getInventoryBreakdown(): Promise<InventoryStatusBreakdown[]> {
    try {
      const res = await fetch(`${API_BASE}/dashboard/inventory-status`);
      if (res.ok) {
        const json = await res.json();
        return json.data;
      }
    } catch {}
    return initialInventoryBreakdown;
  },

  // Action Queue / Work Items
  async getActionQueue() {
    const bookings = await this.getBookings();
    const pendingPayments = bookings.filter(
      (b) => b.status === 'pending_verification' && b.payment_proof
    );
    const pendingDocuments = bookings.filter(
      (b) => b.guarantee_doc && b.guarantee_doc.verification_status === 'pending'
    );
    const todayStr = new Date().toISOString().slice(0, 10);
    const handoversToday = bookings.filter(
      (b) => b.status === 'confirmed' && b.start_date <= todayStr
    );
    const returnsToday = bookings.filter((b) => b.status === 'ongoing' && b.end_date <= todayStr);

    return {
      pendingPayments,
      pendingDocuments,
      handoversToday,
      returnsToday,
    };
  },

  // Bookings
  async getBookings(): Promise<Booking[]> {
    const stored = localStorage.getItem('admin_bookings');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch {}
    }
    localStorage.setItem('admin_bookings', JSON.stringify(initialBookings));
    return initialBookings;
  },

  async verifyPayment(
    bookingId: string,
    approve: boolean,
    rejectionReason?: string
  ): Promise<boolean> {
    const bookings = await this.getBookings();
    const idx = bookings.findIndex((b) => b.id === bookingId || b.booking_code === bookingId);
    if (idx !== -1) {
      if (approve) {
        bookings[idx].status = 'confirmed';
        if (bookings[idx].payment_proof) {
          bookings[idx].payment_proof!.review_status = 'accepted';
        }
      } else {
        if (bookings[idx].payment_proof) {
          bookings[idx].payment_proof!.review_status = 'rejected';
          bookings[idx].payment_proof!.rejection_reason = rejectionReason || 'Nominal tidak sesuai';
        }
      }
      localStorage.setItem('admin_bookings', JSON.stringify(bookings));
      return true;
    }
    return false;
  },

  async verifyDocument(
    bookingId: string,
    approve: boolean,
    rejectionReason?: string
  ): Promise<boolean> {
    const bookings = await this.getBookings();
    const idx = bookings.findIndex((b) => b.id === bookingId || b.booking_code === bookingId);
    if (idx !== -1 && bookings[idx].guarantee_doc) {
      bookings[idx].guarantee_doc!.verification_status = approve ? 'verified' : 'rejected';
      if (!approve) {
        bookings[idx].guarantee_doc!.rejection_reason =
          rejectionReason || 'Foto identitas tidak jelas';
      }
      localStorage.setItem('admin_bookings', JSON.stringify(bookings));
      return true;
    }
    return false;
  },

  async swapUnit(bookingId: string, itemId: string, newUnitCode: string): Promise<boolean> {
    const bookings = await this.getBookings();
    const bIdx = bookings.findIndex((b) => b.id === bookingId);
    if (bIdx !== -1) {
      const itIdx = bookings[bIdx].items.findIndex((i) => i.id === itemId);
      if (itIdx !== -1 && bookings[bIdx].items[itIdx].item_units?.[0]) {
        bookings[bIdx].items[itIdx].item_units![0].unit_code_snapshot = newUnitCode;
        localStorage.setItem('admin_bookings', JSON.stringify(bookings));
        return true;
      }
    }
    return false;
  },

  async completeHandover(bookingId: string, notes: string): Promise<boolean> {
    const bookings = await this.getBookings();
    const idx = bookings.findIndex((b) => b.id === bookingId);
    if (idx !== -1) {
      bookings[idx].status = 'ongoing';
      if (bookings[idx].items[0]?.item_units?.[0]) {
        bookings[idx].items[0].item_units![0].handed_over_at = new Date().toISOString();
        bookings[idx].items[0].item_units![0].handover_notes = notes;
      }
      localStorage.setItem('admin_bookings', JSON.stringify(bookings));
      return true;
    }
    return false;
  },

  async inspectReturn(
    bookingId: string,
    condition: 'good' | 'minor_damage' | 'major_damage' | 'lost',
    notes: string,
    penaltyAmount: number
  ): Promise<boolean> {
    const bookings = await this.getBookings();
    const idx = bookings.findIndex((b) => b.id === bookingId);
    if (idx !== -1) {
      bookings[idx].status = 'completed';
      if (penaltyAmount > 0) {
        bookings[idx].penalty_total = penaltyAmount;
        bookings[idx].total_amount += penaltyAmount;
      }
      if (bookings[idx].items[0]?.item_units?.[0]) {
        bookings[idx].items[0].item_units![0].returned_at = new Date().toISOString();
        bookings[idx].items[0].item_units![0].return_condition = condition;
        bookings[idx].items[0].item_units![0].return_notes = notes;
      }
      localStorage.setItem('admin_bookings', JSON.stringify(bookings));
      return true;
    }
    return false;
  },

  // Inventory & Units
  async getCameras(): Promise<Camera[]> {
    const stored = localStorage.getItem('admin_cameras');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch {}
    }
    localStorage.setItem('admin_cameras', JSON.stringify(initialCameras));
    return initialCameras;
  },

  async updateUnitStatus(
    cameraId: string,
    unitId: string,
    newStatus: CameraUnit['status']
  ): Promise<boolean> {
    const cameras = await this.getCameras();
    const camIdx = cameras.findIndex((c) => c.id === cameraId);
    if (camIdx !== -1 && cameras[camIdx].units) {
      const uIdx = cameras[camIdx].units!.findIndex((u) => u.id === unitId);
      if (uIdx !== -1) {
        cameras[camIdx].units![uIdx].status = newStatus;
        localStorage.setItem('admin_cameras', JSON.stringify(cameras));
        return true;
      }
    }
    return false;
  },

  async addCameraUnit(
    cameraId: string,
    newUnit: Omit<CameraUnit, 'id' | 'camera_id'>
  ): Promise<CameraUnit | null> {
    const cameras = await this.getCameras();
    const camIdx = cameras.findIndex((c) => c.id === cameraId);
    if (camIdx !== -1) {
      const createdUnit: CameraUnit = {
        ...newUnit,
        id: 'u-' + Date.now(),
        camera_id: cameraId,
      };
      cameras[camIdx].units = cameras[camIdx].units || [];
      cameras[camIdx].units!.push(createdUnit);
      cameras[camIdx].total_units = cameras[camIdx].units!.length;
      localStorage.setItem('admin_cameras', JSON.stringify(cameras));
      return createdUnit;
    }
    return null;
  },

  // Settings
  async getSettings(): Promise<SystemSettings> {
    const stored = localStorage.getItem('admin_settings');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch {}
    }
    return initialSettings;
  },

  async updateSettings(settings: SystemSettings): Promise<boolean> {
    localStorage.setItem('admin_settings', JSON.stringify(settings));
    return true;
  },

  // Reports Export
  async exportCsv(type: 'transactions' | 'revenue' | 'utilization' | 'penalties'): Promise<void> {
    let filename = `laporan_${type}_${new Date().toISOString().slice(0, 10)}.csv`;
    let csvContent = 'data:text/csv;charset=utf-8,';

    if (type === 'transactions') {
      csvContent += 'Kode Booking,Pelanggan,Email,Metode,Status,Subtotal,Total,Dibuat Pada\n';
      initialBookings.forEach((b) => {
        csvContent += `"${b.booking_code}","${b.customer_name}","${b.customer_email}","${b.fulfillment_method}","${b.status}",${b.rental_subtotal},${b.total_amount},"${b.created_at}"\n`;
      });
    } else if (type === 'revenue') {
      csvContent += 'Tanggal,Pendapatan Kotor,Jumlah Booking\n';
      initialRevenueChart.forEach((r) => {
        csvContent += `"${r.date}",${r.revenue},${r.bookings_count}\n`;
      });
    } else if (type === 'utilization') {
      csvContent += 'Model Kamera,Brand,Total Unit,Disewa,Tingkat Utilisasi (%)\n';
      initialPopularCameras.forEach((p) => {
        csvContent += `"${p.name}","${p.brand}",4,${p.rentals_count},75%\n`;
      });
    } else {
      csvContent += 'ID Denda,Kode Booking,Jenis Denda,Nominal,Status Pembayaran\n';
      csvContent += '"PEN-01","BK-202611-1029","Keterlambatan 2 Jam",70000,"Lunas"\n';
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  },
};
