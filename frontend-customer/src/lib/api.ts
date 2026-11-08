import type { Camera, Category, Booking, User, InAppNotification } from '../types';

const API_BASE = '/api/v1';

export const mockCameras: Camera[] = [
  {
    id: 'cam-sony-a7iv',
    category_id: 'cat-mirrorless',
    name: 'Sony Alpha A7 IV Body',
    slug: 'sony-alpha-a7-iv',
    brand: 'Sony',
    description:
      'Kamera hybrid mirrorless full-frame 33MP dengan autofocus real-time AI tracking, perekaman 4K 60p 10-bit 4:2:2, dan 15+ stop dynamic range. Sangat ideal untuk kebutuhan foto komersial dan sinematografi.',
    kit_contents:
      '1x Bodi Sony A7 IV, 2x Baterai NP-FZ100 Original, 1x Dual Charger, 1x SanDisk Extreme Pro 128GB, 1x Strap & Hard Case.',
    daily_price: 350000,
    replacement_value: 36000000,
    is_active: true,
    average_rating: 4.9,
    total_units: 4,
    available_units_count: 3,
    primary_image: {
      image_url:
        'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80',
      is_primary: true,
      alt_text: 'Sony Alpha A7 IV Kamera Mirrorless Full-Frame',
    },
    images: [
      {
        image_url:
          'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80',
        is_primary: true,
      },
      {
        image_url:
          'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&w=800&q=80',
        is_primary: false,
      },
    ],
    specifications: [
      { spec_name: 'Sensor', spec_value: '33MP Full-Frame Exmor R CMOS' },
      { spec_name: 'Prosesor', spec_value: 'BIONZ XR Dual-Engine' },
      { spec_name: 'Perekaman Video', spec_value: '4K 60p 10-Bit 4:2:2 All-Intra' },
      { spec_name: 'Stabilisasi', spec_value: '5-Axis In-Body Image Stabilization (5.5 stops)' },
      { spec_name: 'Slot Memori', spec_value: 'Dual Slot (CFexpress Type A / SD UHS-II)' },
    ],
    reviews: [
      {
        id: 'rev-1',
        rating: 5,
        comment:
          'Sensor bersih bebas debu, baterai 100% full, proses pickup di Senayan cepat sekali!',
        created_at: '2026-11-05',
        user: { name: 'Dimas Wicaksono' },
      },
      {
        id: 'rev-2',
        rating: 5,
        comment: 'Dipakai wedding shot 12 jam aman tanpa overheating. Recommended!',
        created_at: '2026-11-02',
        user: { name: 'Sarah Amanda' },
      },
    ],
  },
  {
    id: 'cam-canon-r5',
    category_id: 'cat-mirrorless',
    name: 'Canon EOS R5 Mirrorless',
    slug: 'canon-eos-r5',
    brand: 'Canon',
    description:
      'Flagship mirrorless 45MP dengan perekaman video 8K RAW internal, sistem autofocus Dual Pixel CMOS AF II legendaris, serta in-body IS hingga 8 stops.',
    kit_contents:
      '1x Bodi Canon R5, 2x Baterai LP-E6NH, 1x Charger, 1x CFexpress Type B 256GB + Card Reader, 1x Rugged Pelican Case.',
    daily_price: 550000,
    replacement_value: 58000000,
    is_active: true,
    average_rating: 4.8,
    total_units: 3,
    available_units_count: 2,
    primary_image: {
      image_url:
        'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&w=800&q=80',
      is_primary: true,
      alt_text: 'Canon EOS R5 Full-Frame 8K Video',
    },
    specifications: [
      { spec_name: 'Sensor', spec_value: '45MP Full-Frame CMOS Sensor' },
      { spec_name: 'Video', spec_value: '8K 30p DCI RAW & 4K 120p 10-Bit' },
      { spec_name: 'Autofocus', spec_value: 'Dual Pixel CMOS AF II (1053 AF Points)' },
      { spec_name: 'Burst Speed', spec_value: 'Hingga 20 fps Electronic Shutter' },
    ],
  },
  {
    id: 'cam-sony-fx3',
    category_id: 'cat-cinema',
    name: 'Sony FX3 Cinema Line',
    slug: 'sony-fx3-cinema-line',
    brand: 'Sony',
    description:
      'Kamera sinema ringkas full-frame dengan kipas pendingin internal untuk perekaman video tanpa batas durasi, profil warna S-Cinetone, dan dual native ISO 800/12800.',
    kit_contents:
      '1x Sony FX3, 1x Top Handle XLR Audio Unit, 2x Baterai FZ100, 1x CFexpress 160GB, 1x Charger, 1x Koper Anti-Benturan.',
    daily_price: 650000,
    replacement_value: 62000000,
    is_active: true,
    average_rating: 5.0,
    total_units: 2,
    available_units_count: 2,
    primary_image: {
      image_url:
        'https://images.unsplash.com/photo-1589872766857-2110abb95a08?auto=format&fit=crop&w=800&q=80',
      is_primary: true,
      alt_text: 'Sony FX3 Cinema Line Full Frame',
    },
    specifications: [
      { spec_name: 'Sensor', spec_value: '12.1MP Full-Frame Exmor R BSI CMOS' },
      { spec_name: 'Base ISO', spec_value: 'Dual Base ISO 800 / 12,800' },
      { spec_name: 'Audio', spec_value: 'Detachable XLR Handle 4-Channel Audio' },
      { spec_name: 'Pendingin', spec_value: 'Active Cooling Fan (No Overheating)' },
    ],
  },
  {
    id: 'cam-fuji-xt5',
    category_id: 'cat-mirrorless',
    name: 'Fujifilm X-T5 Mirrorless',
    slug: 'fujifilm-x-t5',
    brand: 'Fujifilm',
    description:
      'Kamera fotografi klasik dial-operated dengan sensor 40MP X-Trans CMOS 5 HR, simulasi film legendaris Fujifilm (Classic Chrome, Nostalgic Neg), dan 7-stop IBIS.',
    kit_contents:
      '1x Bodi X-T5 Black, 2x Baterai NP-W235, 1x SD Card 128GB UHS-II, 1x Strap Kulit Retro, 1x Soft Bag.',
    daily_price: 300000,
    replacement_value: 29000000,
    is_active: true,
    average_rating: 4.9,
    total_units: 3,
    available_units_count: 3,
    primary_image: {
      image_url:
        'https://images.unsplash.com/photo-1510127034890-ba27508e9f1c?auto=format&fit=crop&w=800&q=80',
      is_primary: true,
      alt_text: 'Fujifilm X-T5 Mirrorless Camera',
    },
    specifications: [
      { spec_name: 'Sensor', spec_value: '40.2MP X-Trans CMOS 5 HR Sensor' },
      { spec_name: 'Video', spec_value: '6.2K 30p, 4K 60p 10-Bit 4:2:2' },
      { spec_name: 'Shutter Speed', spec_value: 'Up to 1/180,000s Electronic Shutter' },
      { spec_name: 'Film Simulation', spec_value: '19 Mode Simulasi Film Klasik' },
    ],
  },
  {
    id: 'lens-sony-2470gm2',
    category_id: 'cat-lenses',
    name: 'Sony FE 24-70mm f/2.8 GM II',
    slug: 'sony-fe-24-70mm-f28-gm-ii',
    brand: 'Sony',
    description:
      'Lensa standar zoom flagship generasi kedua dengan bobot 20% lebih ringan, 4 motor XD Linear untuk autofokus super senyap, dan aperture f/2.8 konstan di seluruh fokal.',
    kit_contents:
      '1x Lensa 24-70mm GM II, 1x Lens Hood, 1x Front & Rear Cap, 1x B+W UV Filter 82mm, 1x Pouch.',
    daily_price: 250000,
    replacement_value: 32000000,
    is_active: true,
    average_rating: 5.0,
    total_units: 5,
    available_units_count: 4,
    primary_image: {
      image_url:
        'https://images.unsplash.com/photo-1617005082133-548c4dd27f35?auto=format&fit=crop&w=800&q=80',
      is_primary: true,
      alt_text: 'Sony FE 24-70mm f2.8 G Master II Lens',
    },
    specifications: [
      { spec_name: 'Focal Length', spec_value: '24-70mm' },
      { spec_name: 'Max Aperture', spec_value: 'f/2.8 Constant' },
      { spec_name: 'Filter Diameter', spec_value: '82mm' },
      { spec_name: 'Berat', spec_value: '695 gram' },
    ],
  },
  {
    id: 'lens-canon-70200rf',
    category_id: 'cat-lenses',
    name: 'Canon RF 70-200mm f/2.8L IS USM',
    slug: 'canon-rf-70-200mm-f28l-is-usm',
    brand: 'Canon',
    description:
      'Lensa telefoto seri L untuk sistem EOS R. Desain teleskopik ringkas dengan stabilisasi optik 5-stop dan bokeh creamy berkarakter untuk portrait dan olahraga.',
    kit_contents:
      '1x Lensa RF 70-200mm f/2.8L, 1x Tripod Mount Ring, 1x Lens Hood, 1x Filter 77mm, 1x Pouch.',
    daily_price: 320000,
    replacement_value: 39000000,
    is_active: true,
    average_rating: 4.9,
    total_units: 3,
    available_units_count: 2,
    primary_image: {
      image_url:
        'https://images.unsplash.com/photo-1622434641406-a158123450f9?auto=format&fit=crop&w=800&q=80',
      is_primary: true,
      alt_text: 'Canon RF 70-200mm f2.8L Telephoto Lens',
    },
    specifications: [
      { spec_name: 'Focal Length', spec_value: '70-200mm' },
      { spec_name: 'Image Stabilization', spec_value: 'Optical IS 5 Stops' },
      { spec_name: 'Aperture Blades', spec_value: '9 Rounded Diaphragm Blades' },
    ],
  },
];

export const mockCategories: Category[] = [
  { id: 'cat-all', name: 'Semua Gear', slug: 'all' },
  { id: 'cat-mirrorless', name: 'Kamera Mirrorless', slug: 'mirrorless', cameras_count: 3 },
  { id: 'cat-cinema', name: 'Kamera Sinema', slug: 'cinema', cameras_count: 1 },
  { id: 'cat-lenses', name: 'Lensa Prime & Zoom', slug: 'lensa', cameras_count: 2 },
  { id: 'cat-accessories', name: 'Audio, Lighting & Grip', slug: 'aksesoris', cameras_count: 0 },
];

export const initialMockBookings: Booking[] = [
  {
    id: 'bk-demo-ongoing-01',
    booking_code: 'BK-202611-7892',
    status: 'ongoing',
    fulfillment_method: 'pickup',
    customer_name: 'Budi Pratama',
    customer_email: 'budi.pratama@example.com',
    customer_phone: '081289123456',
    rental_subtotal: 700000,
    delivery_fee: 0,
    total_amount: 700000,
    start_date: new Date(Date.now() - 86400000).toISOString().slice(0, 10), // Yesterday
    end_date: new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10), // Day after tomorrow
    expires_at: new Date(Date.now() + 86400000 * 2).toISOString(),
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    payment: {
      id: 'pay-demo-01',
      status: 'verified',
      amount_due: 700000,
      method_snapshot: {
        provider_name: 'BCA Virtual Account',
        account_number: '8270 1928 3341',
        account_holder: 'PT CAMERA RENTAL INDONESIA',
      },
      proof: {
        id: 'proof-demo-01',
        transfer_amount: 700000,
        transfer_date: new Date(Date.now() - 86400000 * 2).toISOString().slice(0, 10),
        sender_name: 'Budi Pratama',
        sender_bank: 'BCA',
        review_status: 'accepted',
      },
    },
    items: [
      {
        id: 'item-demo-01',
        camera_id: 'cam-sony-a7iv',
        camera_name_snapshot: 'Sony Alpha A7 IV Body',
        daily_price_snapshot: 350000,
        quantity: 1,
        start_date: new Date(Date.now() - 86400000).toISOString().slice(0, 10),
        end_date: new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10),
        total_days: 3,
        subtotal: 700000,
        item_units: [
          {
            id: 'unit-demo-01',
            unit_code_snapshot: 'CAM-SNY-A7M4-02',
            handed_over_at: new Date(Date.now() - 86400000).toISOString(),
            handover_condition_notes:
              'Bodi mulus tanpa lecet, sensor optik steril terkalibrasi, shutter count 4.210, 2 baterai 100%, tas & strap lengkap.',
          },
        ],
      },
    ],
  },
  {
    id: 'bk-demo-pending-02',
    booking_code: 'BK-202611-4410',
    status: 'pending_payment',
    fulfillment_method: 'delivery',
    customer_name: 'Budi Pratama',
    customer_email: 'budi.pratama@example.com',
    customer_phone: '081289123456',
    delivery_address_snapshot: {
      label: 'Studio Kreatif Kebayoran',
      full_address: 'Jl. Gandaria Tengah III No. 12, RT 04 / RW 02, Kramat Pela',
      city: 'Jakarta Selatan',
    },
    rental_subtotal: 870000,
    delivery_fee: 50000,
    total_amount: 920000,
    start_date: new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10),
    end_date: new Date(Date.now() + 86400000 * 4).toISOString().slice(0, 10),
    expires_at: new Date(Date.now() + 3 * 3600 * 1000).toISOString(),
    created_at: new Date().toISOString(),
    payment: {
      id: 'pay-demo-02',
      status: 'waiting',
      amount_due: 920000,
      method_snapshot: {
        provider_name: 'Mandiri Virtual Account',
        account_number: '8801 2093 1184',
        account_holder: 'PT CAMERA RENTAL INDONESIA',
      },
    },
    items: [
      {
        id: 'item-demo-02',
        camera_id: 'cam-canon-r5',
        camera_name_snapshot: 'Canon EOS R5 Mirrorless',
        daily_price_snapshot: 550000,
        quantity: 1,
        start_date: new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10),
        end_date: new Date(Date.now() + 86400000 * 4).toISOString().slice(0, 10),
        total_days: 2,
        subtotal: 550000,
      },
      {
        id: 'item-demo-03',
        camera_id: 'cam-canon-rf-70-200',
        camera_name_snapshot: 'Canon RF 70-200mm f/2.8L IS USM',
        daily_price_snapshot: 320000,
        quantity: 1,
        start_date: new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10),
        end_date: new Date(Date.now() + 86400000 * 4).toISOString().slice(0, 10),
        total_days: 2,
        subtotal: 320000,
      },
    ],
  },
];

export const api = {
  // Catalog
  async getCategories(): Promise<Category[]> {
    try {
      const res = await fetch(`${API_BASE}/categories`);
      if (res.ok) {
        const json = await res.json();
        return [{ id: 'cat-all', name: 'Semua Gear', slug: 'all' }, ...(json.data || [])];
      }
    } catch {}
    return mockCategories;
  },

  async getCameras(params?: { category?: string; search?: string }): Promise<Camera[]> {
    try {
      let url = `${API_BASE}/cameras?per_page=50`;
      if (params?.category && params.category !== 'all') {
        url += `&category_slug=${encodeURIComponent(params.category)}`;
      }
      if (params?.search) {
        url += `&search=${encodeURIComponent(params.search)}`;
      }
      const res = await fetch(url);
      if (res.ok) {
        const json = await res.json();
        if (json.data && json.data.length > 0) return json.data;
      }
    } catch {}

    // Fallback to rich mock data
    let filtered = [...mockCameras];
    if (params?.category && params.category !== 'all') {
      const catId = `cat-${params.category}`;
      filtered = filtered.filter(
        (c) => c.category_id === catId || c.category?.slug === params.category
      );
    }
    if (params?.search) {
      const q = params.search.toLowerCase();
      filtered = filtered.filter(
        (c) => c.name.toLowerCase().includes(q) || c.brand.toLowerCase().includes(q)
      );
    }
    return filtered;
  },

  async getCameraDetail(slug: string): Promise<Camera | null> {
    try {
      const res = await fetch(`${API_BASE}/cameras/${slug}`);
      if (res.ok) {
        const json = await res.json();
        return json.data;
      }
    } catch {}
    return mockCameras.find((c) => c.slug === slug || c.id === slug) || null;
  },

  // Auth
  async getCurrentUser(): Promise<User | null> {
    const stored = localStorage.getItem('camerarental_user');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch {}
    }
    // Default logged-in demo user for frictionless testing
    const defaultUser: User = {
      id: 'usr-customer-1',
      name: 'Budi Pratama',
      email: 'budi.pratama@example.com',
      phone: '081289123456',
      role: 'customer',
    };
    localStorage.setItem('camerarental_user', JSON.stringify(defaultUser));
    return defaultUser;
  },

  async login(email: string): Promise<User> {
    const user: User = {
      id: 'usr-customer-' + Math.random().toString(36).substring(2, 6),
      name: email
        .split('@')[0]
        .replace(/[._]/g, ' ')
        .replace(/\b\w/g, (l) => l.toUpperCase()),
      email,
      phone: '081289123456',
      role: 'customer',
    };
    localStorage.setItem('camerarental_user', JSON.stringify(user));
    return user;
  },

  async logout(): Promise<void> {
    localStorage.removeItem('camerarental_user');
  },

  // Bookings
  async getBookings(): Promise<Booking[]> {
    const stored = localStorage.getItem('camerarental_bookings');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch {}
    }
    // Seed initial mock bookings
    localStorage.setItem('camerarental_bookings', JSON.stringify(initialMockBookings));
    return initialMockBookings;
  },

  async createBooking(bookingData: Partial<Booking>): Promise<Booking> {
    const existing = await this.getBookings();
    const newBooking: Booking = {
      id: 'bk-' + Math.random().toString(36).substring(2, 9),
      booking_code:
        'BK-' +
        new Date().toISOString().slice(0, 10).replace(/-/g, '') +
        '-' +
        Math.random().toString(36).substring(2, 6).toUpperCase(),
      status: 'pending_payment',
      fulfillment_method: bookingData.fulfillment_method || 'pickup',
      customer_name: bookingData.customer_name || 'Budi Pratama',
      customer_email: bookingData.customer_email || 'budi.pratama@example.com',
      customer_phone: bookingData.customer_phone || '081289123456',
      delivery_address_snapshot: bookingData.delivery_address_snapshot,
      rental_subtotal: bookingData.rental_subtotal || 0,
      delivery_fee: bookingData.delivery_fee || 0,
      total_amount: (bookingData.rental_subtotal || 0) + (bookingData.delivery_fee || 0),
      start_date: bookingData.start_date || new Date().toISOString().slice(0, 10),
      end_date: bookingData.end_date || new Date().toISOString().slice(0, 10),
      expires_at: new Date(Date.now() + 3 * 3600 * 1000).toISOString(), // 3 hours
      items: bookingData.items || [],
      payment: bookingData.payment || {
        id: 'pay-' + Math.random().toString(36).substring(2, 7),
        status: 'waiting',
        amount_due: (bookingData.rental_subtotal || 0) + (bookingData.delivery_fee || 0),
        method_snapshot: {
          provider_name: 'BCA Virtual Account',
          account_number: '8270 1928 3341',
          account_holder: 'PT CAMERA RENTAL INDONESIA',
        },
      },
      created_at: new Date().toISOString(),
    };

    const updated = [newBooking, ...existing];
    localStorage.setItem('camerarental_bookings', JSON.stringify(updated));
    return newBooking;
  },

  async getBookingDetail(id: string): Promise<Booking | null> {
    const bookings = await this.getBookings();
    return bookings.find((b) => b.id === id || b.booking_code === id) || null;
  },

  async uploadPaymentProof(
    bookingId: string,
    proofData: { sender_name: string; sender_bank: string; transfer_amount: number }
  ): Promise<Booking | null> {
    const bookings = await this.getBookings();
    const index = bookings.findIndex((b) => b.id === bookingId || b.booking_code === bookingId);
    if (index !== -1) {
      bookings[index].status = 'pending_verification';
      bookings[index].payment = {
        ...(bookings[index].payment || {
          id: 'pay-' + Date.now(),
          amount_due: bookings[index].total_amount,
        }),
        status: 'submitted',
        proof: {
          id: 'proof-' + Date.now(),
          transfer_amount: proofData.transfer_amount,
          transfer_date: new Date().toISOString().slice(0, 10),
          sender_name: proofData.sender_name,
          sender_bank: proofData.sender_bank,
          review_status: 'pending',
        },
      };
      localStorage.setItem('camerarental_bookings', JSON.stringify(bookings));
      return bookings[index];
    }
    return null;
  },

  async cancelBooking(id: string, _reason?: string): Promise<boolean> {
    const bookings = await this.getBookings();
    const index = bookings.findIndex((b) => b.id === id || b.booking_code === id);
    if (index !== -1) {
      bookings[index].status = 'cancelled';
      localStorage.setItem('camerarental_bookings', JSON.stringify(bookings));
      return true;
    }
    return false;
  },

  async submitReview(
    cameraId: string,
    review: { rating: number; comment: string; user_name: string }
  ): Promise<boolean> {
    const targetCamera = mockCameras.find((c) => c.id === cameraId || c.slug === cameraId);
    if (targetCamera) {
      targetCamera.reviews = targetCamera.reviews || [];
      targetCamera.reviews.unshift({
        id: 'rev-' + Date.now(),
        rating: review.rating,
        comment: review.comment,
        created_at: new Date().toISOString().slice(0, 10),
        user: { name: review.user_name },
      });
      return true;
    }
    return false;
  },

  // Notifications
  async getNotifications(): Promise<InAppNotification[]> {
    return [
      {
        id: 'notif-1',
        data: {
          title: 'Booking Dikonfirmasi',
          message:
            'Booking BK-202611-7892 telah diverifikasi. Unit Sony Alpha A7 IV Body siap diambil di Toko Senayan.',
          type: 'booking_confirmed',
        },
        read_at: null,
        created_at: new Date().toISOString(),
      },
      {
        id: 'notif-2',
        data: {
          title: 'Selamat Datang di Camera Rental',
          message: 'Pilih gear terbaik untuk kebutuhan foto & video komersial Anda.',
          type: 'welcome',
        },
        read_at: '2026-11-07T10:00:00Z',
        created_at: '2026-11-07T09:00:00Z',
      },
    ];
  },
};
