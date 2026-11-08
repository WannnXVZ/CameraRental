import type { Camera, Category, Booking, User } from '../types';

export const mockCategories: Category[] = [
  { id: 'all', name: 'Semua Gear', slug: 'all' },
  { id: 'cat-mirrorless', name: 'Mirrorless', slug: 'mirrorless', cameras_count: 2 },
  { id: 'cat-cinema', name: 'Sinema', slug: 'cinema', cameras_count: 1 },
  { id: 'cat-lenses', name: 'Lensa GM / L', slug: 'lensa', cameras_count: 2 },
];

export const mockCameras: Camera[] = [
  {
    id: 'cam-sony-a7iv',
    category_id: 'cat-mirrorless',
    name: 'Sony Alpha A7 IV Body',
    slug: 'sony-alpha-a7-iv',
    brand: 'Sony',
    description:
      'Hybrid mirrorless full-frame 33MP dengan autofocus real-time AI tracking, perekaman 4K 60p 10-bit 4:2:2, dan 15+ stop dynamic range.',
    kit_contents:
      '1x Bodi Sony A7 IV, 2x Baterai NP-FZ100, 1x Dual Charger, 1x SanDisk 128GB, 1x Hard Case.',
    daily_price: 350000,
    replacement_value: 36000000,
    image_url:
      'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=600&q=80',
    is_active: true,
    total_units: 4,
    available_units_count: 3,
    average_rating: 4.9,
    specifications: [
      { spec_name: 'Sensor', spec_value: '33MP Full-Frame Exmor R CMOS' },
      { spec_name: 'Video', spec_value: '4K 60p 10-Bit 4:2:2 All-Intra' },
      { spec_name: 'Stabilisasi', spec_value: '5-Axis In-Body Stabilization' },
    ],
    reviews: [
      {
        id: 'rev-1',
        rating: 5,
        comment: 'Sensor bersih steril, baterai 100% full, proses pickup cepat!',
        created_at: '2026-11-05',
        user_name: 'Dimas W.',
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
      'Flagship mirrorless 45MP dengan perekaman video 8K RAW internal, sistem Dual Pixel CMOS AF II legendaris, dan IBIS 8 stops.',
    kit_contents:
      '1x Bodi Canon R5, 2x Baterai LP-E6NH, 1x Charger, 1x CFexpress Type B 256GB, 1x Rugged Pelican Case.',
    daily_price: 550000,
    replacement_value: 58000000,
    image_url:
      'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&w=600&q=80',
    is_active: true,
    total_units: 3,
    available_units_count: 2,
    average_rating: 4.8,
    specifications: [
      { spec_name: 'Sensor', spec_value: '45MP Full-Frame CMOS' },
      { spec_name: 'Video', spec_value: '8K 30p RAW & 4K 120p' },
      { spec_name: 'Stabilisasi', spec_value: 'In-Body IS hingga 8 stops' },
    ],
  },
  {
    id: 'cam-sony-fx3',
    category_id: 'cat-cinema',
    name: 'Sony FX3 Cinema Line',
    slug: 'sony-fx3-cinema',
    brand: 'Sony',
    description:
      'Kamera sinema full-frame ringkas dengan handle unit audio XLR, pendingin aktif internal anti-overheat, dan profil warna S-Cinetone.',
    kit_contents:
      '1x Bodi Sony FX3, 1x XLR Audio Handle, 3x Baterai NP-FZ100, 1x Dual Charger, 1x CFexpress Type A 160GB, 1x Hard Case.',
    daily_price: 850000,
    replacement_value: 65000000,
    image_url:
      'https://images.unsplash.com/photo-1588117305388-c2631a279f82?auto=format&fit=crop&w=600&q=80',
    is_active: true,
    total_units: 2,
    available_units_count: 1,
    average_rating: 5.0,
    specifications: [
      { spec_name: 'Sensor', spec_value: '12.1MP Full-Frame Exmor R' },
      { spec_name: 'Video', spec_value: '4K 120p 10-Bit 4:2:2 All-Intra' },
      { spec_name: 'Audio', spec_value: 'Dual XLR / TRS Combo Inputs' },
    ],
  },
  {
    id: 'cam-canon-rf-70-200',
    category_id: 'cat-lenses',
    name: 'Canon RF 70-200mm f/2.8L IS',
    slug: 'canon-rf-70-200',
    brand: 'Canon',
    description:
      'Lensa telefoto seri L untuk sistem EOS R. Desain teleskopik ringkas dengan stabilisasi optik 5-stop dan bokeh creamy.',
    kit_contents:
      '1x Lensa RF 70-200mm f/2.8L, 1x Tripod Mount Ring, 1x Lens Hood, 1x Filter 77mm, 1x Pouch.',
    daily_price: 320000,
    replacement_value: 39000000,
    image_url:
      'https://images.unsplash.com/photo-1622434641406-a158123450f9?auto=format&fit=crop&w=600&q=80',
    is_active: true,
    total_units: 3,
    available_units_count: 2,
    average_rating: 4.9,
    specifications: [
      { spec_name: 'Focal Length', spec_value: '70-200mm' },
      { spec_name: 'Aperture', spec_value: 'f/2.8 Constant' },
      { spec_name: 'Stabilisasi', spec_value: 'Optical IS 5 Stops' },
    ],
  },
  {
    id: 'cam-sony-fe-24-70',
    category_id: 'cat-lenses',
    name: 'Sony FE 24-70mm f/2.8 GM II',
    slug: 'sony-fe-24-70-gm-ii',
    brand: 'Sony',
    description:
      'Lensa zoom standar profesional teringan di kelasnya dengan 4 motor linear XD ekstrem cepat dan optik G Master super tajam.',
    kit_contents: '1x Lensa 24-70mm GM II, 1x Lens Hood, 1x Filter UV 82mm, 1x Pouch.',
    daily_price: 280000,
    replacement_value: 33000000,
    image_url:
      'https://images.unsplash.com/photo-1617005082133-548c4dd27f35?auto=format&fit=crop&w=600&q=80',
    is_active: true,
    total_units: 3,
    available_units_count: 2,
    average_rating: 4.9,
    specifications: [
      { spec_name: 'Focal Length', spec_value: '24-70mm' },
      { spec_name: 'Aperture', spec_value: 'f/2.8 Constant' },
      { spec_name: 'Motor AF', spec_value: '4x XD Linear Motors' },
    ],
  },
];

export const initialMobileBookings: Booking[] = [
  {
    id: 'bk-mobile-01',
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
    payment_proof_submitted: true,
    guarantee_doc_submitted: true,
    items: [
      {
        id: 'it-mob-1',
        camera_id: 'cam-sony-a7iv',
        camera_name_snapshot: 'Sony Alpha A7 IV Body',
        daily_price_snapshot: 350000,
        quantity: 1,
        start_date: '2026-11-07',
        end_date: '2026-11-09',
        total_days: 2,
        subtotal: 700000,
        item_units: [
          {
            id: 'u-sn-1',
            unit_code_snapshot: 'CAM-SNY-A7M4-02',
            handed_over_at: '2026-11-07T09:30:00Z',
            handover_condition_notes:
              'Bodi mulus, sensor steril terkalibrasi, shutter 4.210, 2 baterai 100%.',
          },
        ],
      },
    ],
  },
  {
    id: 'bk-mobile-02',
    booking_code: 'BK-202611-4410',
    status: 'pending_payment',
    fulfillment_method: 'delivery',
    customer_name: 'Budi Pratama',
    customer_email: 'budi.pratama@example.com',
    customer_phone: '081289123456',
    delivery_address: 'Jl. Gandaria Tengah III No. 12, Kebayoran Baru, Jakarta Selatan',
    rental_subtotal: 870000,
    delivery_fee: 50000,
    total_amount: 920000,
    start_date: '2026-11-11',
    end_date: '2026-11-12',
    expires_at: new Date(Date.now() + 3 * 3600 * 1000).toISOString(),
    created_at: new Date().toISOString(),
    payment_proof_submitted: false,
    guarantee_doc_submitted: false,
    items: [
      {
        id: 'it-mob-2',
        camera_id: 'cam-canon-r5',
        camera_name_snapshot: 'Canon EOS R5 Mirrorless',
        daily_price_snapshot: 550000,
        quantity: 1,
        start_date: '2026-11-11',
        end_date: '2026-11-12',
        total_days: 2,
        subtotal: 550000,
      },
      {
        id: 'it-mob-3',
        camera_id: 'cam-canon-rf-70-200',
        camera_name_snapshot: 'Canon RF 70-200mm f/2.8L IS',
        daily_price_snapshot: 320000,
        quantity: 1,
        start_date: '2026-11-11',
        end_date: '2026-11-12',
        total_days: 2,
        subtotal: 320000,
      },
    ],
  },
];

let inMemoryBookings = [...initialMobileBookings];

export const mobileApi = {
  async getCategories(): Promise<Category[]> {
    return Promise.resolve(mockCategories);
  },

  async getCameras(categorySlug?: string, search?: string): Promise<Camera[]> {
    let result = [...mockCameras];
    if (categorySlug && categorySlug !== 'all') {
      const catId = `cat-${categorySlug}`;
      result = result.filter((c) => c.category_id === catId);
    }
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (c) => c.name.toLowerCase().includes(q) || c.brand.toLowerCase().includes(q)
      );
    }
    return Promise.resolve(result);
  },

  async getBookings(): Promise<Booking[]> {
    return Promise.resolve(inMemoryBookings);
  },

  async createBooking(bookingData: Partial<Booking>): Promise<Booking> {
    const newBooking: Booking = {
      id: 'bk-mob-' + Math.random().toString(36).substring(2, 8),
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
      delivery_address: bookingData.delivery_address,
      rental_subtotal: bookingData.rental_subtotal || 0,
      delivery_fee: bookingData.delivery_fee || 0,
      total_amount: (bookingData.rental_subtotal || 0) + (bookingData.delivery_fee || 0),
      start_date: bookingData.start_date || new Date().toISOString().slice(0, 10),
      end_date: bookingData.end_date || new Date().toISOString().slice(0, 10),
      expires_at: new Date(Date.now() + 3 * 3600 * 1000).toISOString(),
      created_at: new Date().toISOString(),
      items: bookingData.items || [],
      payment_proof_submitted: false,
      guarantee_doc_submitted: false,
    };
    inMemoryBookings = [newBooking, ...inMemoryBookings];
    return Promise.resolve(newBooking);
  },

  async submitPaymentProof(bookingId: string): Promise<boolean> {
    const idx = inMemoryBookings.findIndex((b) => b.id === bookingId);
    if (idx !== -1) {
      inMemoryBookings[idx].status = 'pending_verification';
      inMemoryBookings[idx].payment_proof_submitted = true;
      return Promise.resolve(true);
    }
    return Promise.resolve(false);
  },

  async submitGuaranteeDoc(bookingId: string): Promise<boolean> {
    const idx = inMemoryBookings.findIndex((b) => b.id === bookingId);
    if (idx !== -1) {
      inMemoryBookings[idx].guarantee_doc_submitted = true;
      return Promise.resolve(true);
    }
    return Promise.resolve(false);
  },
};
