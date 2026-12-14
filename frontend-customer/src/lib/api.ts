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
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8b/Sony_A7_IV_%28ILCE-7M4%29_-_by_Henry_S%C3%B6derlund_%2851739988735%29.jpg/960px-Sony_A7_IV_%28ILCE-7M4%29_-_by_Henry_S%C3%B6derlund_%2851739988735%29.jpg',
      is_primary: true,
      alt_text: 'Sony Alpha A7 IV Kamera Mirrorless Full-Frame',
    },
    images: [
      {
        image_url:
          'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8b/Sony_A7_IV_%28ILCE-7M4%29_-_by_Henry_S%C3%B6derlund_%2851739988735%29.jpg/960px-Sony_A7_IV_%28ILCE-7M4%29_-_by_Henry_S%C3%B6derlund_%2851739988735%29.jpg',
        is_primary: true,
      },
      {
        image_url:
          'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/ff/Sony.alpha.7IV.G-Master.24-105mm.DSC00141.jpg/960px-Sony.alpha.7IV.G-Master.24-105mm.DSC00141.jpg',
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
          'Sensor bersih bebas debu, baterai 100% full, proses pickup di counter cepat sekali!',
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
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/88/Canon_EOS_R5.jpg/960px-Canon_EOS_R5.jpg',
      is_primary: true,
      alt_text: 'Canon EOS R5 Full-Frame 8K Video',
    },
    specifications: [
      { spec_name: 'Sensor', spec_value: '45MP Full-Frame CMOS Sensor' },
      { spec_name: 'Video', spec_value: '8K 30p DCI RAW & 4K 120p 10-Bit' },
      { spec_name: 'Autofocus', spec_value: 'Dual Pixel CMOS AF II (1053 AF Points)' },
      { spec_name: 'Burst Speed', spec_value: 'Hingga 20 fps Electronic Shutter' },
    ],
    reviews: [
      {
        id: 'rev-r5-1',
        rating: 5,
        comment: 'Resolusi 45MP tajam banget untuk foto produk komersial dan billboard.',
        created_at: '2026-11-01',
        user: { name: 'Rizky Pratama' },
      },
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
      '1x Bodi X-T5, 2x Baterai NP-W235, 1x SD Card 128GB UHS-II, 1x Strap Kulit Retro, 1x Soft Bag.',
    daily_price: 300000,
    replacement_value: 29000000,
    is_active: true,
    average_rating: 4.9,
    total_units: 3,
    available_units_count: 3,
    primary_image: {
      image_url:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ef/Fujifilm-X-T5.jpg/960px-Fujifilm-X-T5.jpg',
      is_primary: true,
      alt_text: 'Fujifilm X-T5 Mirrorless Camera',
    },
    images: [
      {
        image_url:
          'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ef/Fujifilm-X-T5.jpg/960px-Fujifilm-X-T5.jpg',
        is_primary: true,
      },
      {
        image_url:
          'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6c/Fujifilm_X-T5.jpg/960px-Fujifilm_X-T5.jpg',
        is_primary: false,
      },
    ],
    specifications: [
      { spec_name: 'Sensor', spec_value: '40.2MP X-Trans CMOS 5 HR Sensor' },
      { spec_name: 'Video', spec_value: '6.2K 30p, 4K 60p 10-Bit 4:2:2' },
      { spec_name: 'Shutter Speed', spec_value: 'Up to 1/180,000s Electronic Shutter' },
      { spec_name: 'Film Simulation', spec_value: '19 Mode Simulasi Film Klasik' },
    ],
    reviews: [
      {
        id: 'rev-xt5-1',
        rating: 5,
        comment: 'Warna JPEG langsung jadi dari kamera sangat estetik untuk prewedding.',
        created_at: '2026-10-28',
        user: { name: 'Nadia Kusuma' },
      },
    ],
  },
  {
    id: 'cam-canon-5d4',
    category_id: 'cat-dslr',
    name: 'Canon EOS 5D Mark IV DSLR',
    slug: 'canon-eos-5d-mark-iv',
    brand: 'Canon',
    description:
      'DSLR full-frame legendaris 30.4MP dengan ketahanan bodi magnesium alloy weather-sealed, Dual Pixel AF untuk live view, dan warna kulit natural khas Canon.',
    kit_contents:
      '1x Bodi Canon 5D Mark IV, 2x Baterai LP-E6N, 1x Charger, 1x CF Card 64GB + SD 64GB, 1x Strap & Hard Case.',
    daily_price: 275000,
    replacement_value: 32000000,
    is_active: true,
    average_rating: 4.8,
    total_units: 3,
    available_units_count: 2,
    primary_image: {
      image_url:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/70/Canon_EOS_5D_Mark_IV_%28Front%29%2C_1803241116%2C_ako.jpg/960px-Canon_EOS_5D_Mark_IV_%28Front%29%2C_1803241116%2C_ako.jpg',
      is_primary: true,
      alt_text: 'Canon EOS 5D Mark IV DSLR Full-Frame',
    },
    images: [
      {
        image_url:
          'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/70/Canon_EOS_5D_Mark_IV_%28Front%29%2C_1803241116%2C_ako.jpg/960px-Canon_EOS_5D_Mark_IV_%28Front%29%2C_1803241116%2C_ako.jpg',
        is_primary: true,
      },
      {
        image_url:
          'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7f/Canon_EOS_5D_Mark_IV_%28Rear%29%2C_1803241121%2C_ako.jpg/960px-Canon_EOS_5D_Mark_IV_%28Rear%29%2C_1803241121%2C_ako.jpg',
        is_primary: false,
      },
    ],
    specifications: [
      { spec_name: 'Sensor', spec_value: '30.4MP Full-Frame CMOS' },
      { spec_name: 'Sistem AF', spec_value: '61-Point High Density Reticular AF II' },
      { spec_name: 'Video', spec_value: '4K DCI 30p Motion JPEG' },
      { spec_name: 'Ketahanan Bodi', spec_value: 'Magnesium Alloy Weather-Sealed' },
    ],
    reviews: [
      {
        id: 'rev-5d4-1',
        rating: 5,
        comment: 'Workhorse andalan untuk event outdoor seharian, baterai awet dan tangguh.',
        created_at: '2026-11-03',
        user: { name: 'Hendra Wijaya' },
      },
    ],
  },
  {
    id: 'cam-nikon-d850',
    category_id: 'cat-dslr',
    name: 'Nikon D850 DSLR',
    slug: 'nikon-d850',
    brand: 'Nikon',
    description:
      'DSLR full-frame resolusi tinggi 45.7MP BSI CMOS tanpa optical low-pass filter, dynamic range luar biasa di ISO 64, dan 153-point AF untuk studio & landscape.',
    kit_contents:
      '1x Bodi Nikon D850, 2x Baterai EN-EL15b, 1x Charger, 1x XQD Card 128GB + Reader, 1x Tas Pelindung.',
    daily_price: 325000,
    replacement_value: 38000000,
    is_active: true,
    average_rating: 4.9,
    total_units: 2,
    available_units_count: 2,
    primary_image: {
      image_url:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9b/Nikon_DSLR_camera_D850.jpg/960px-Nikon_DSLR_camera_D850.jpg',
      is_primary: true,
      alt_text: 'Nikon D850 DSLR Full-Frame 45.7MP',
    },
    images: [
      {
        image_url:
          'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9b/Nikon_DSLR_camera_D850.jpg/960px-Nikon_DSLR_camera_D850.jpg',
        is_primary: true,
      },
      {
        image_url:
          'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7d/20171009_D850_front.jpg/960px-20171009_D850_front.jpg',
        is_primary: false,
      },
    ],
    specifications: [
      { spec_name: 'Sensor', spec_value: '45.7MP Full-Frame BSI CMOS (No OLPF)' },
      { spec_name: 'Base ISO', spec_value: 'ISO 64 - 25,600 (Expandable 32 - 102,400)' },
      { spec_name: 'Sistem AF', spec_value: 'Multi-CAM 20K 153-Point AF' },
      { spec_name: 'Burst Speed', spec_value: '7 fps (9 fps dengan Battery Grip)' },
    ],
    reviews: [
      {
        id: 'rev-d850-1',
        rating: 5,
        comment: 'Detail foto studio & arsitektur benar-benar tajam di ISO 64.',
        created_at: '2026-10-30',
        user: { name: 'Arif Santoso' },
      },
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
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/85/Sony_FX3_with_Sony_FE_24mm_F1.4_GM_-_by_Henry_S%C3%B6derlund_%2851061907312%2C_cropped%29.jpg/960px-Sony_FX3_with_Sony_FE_24mm_F1.4_GM_-_by_Henry_S%C3%B6derlund_%2851061907312%2C_cropped%29.jpg',
      is_primary: true,
      alt_text: 'Sony FX3 Cinema Line Full Frame',
    },
    specifications: [
      { spec_name: 'Sensor', spec_value: '12.1MP Full-Frame Exmor R BSI CMOS' },
      { spec_name: 'Base ISO', spec_value: 'Dual Base ISO 800 / 12,800' },
      { spec_name: 'Audio', spec_value: 'Detachable XLR Handle 4-Channel Audio' },
      { spec_name: 'Pendingin', spec_value: 'Active Cooling Fan (No Overheating)' },
    ],
    reviews: [
      {
        id: 'rev-fx3-1',
        rating: 5,
        comment: 'Low light ISO 12800 bersih sekali untuk shooting film pendek malam hari.',
        created_at: '2026-11-04',
        user: { name: 'Bagas Prakoso' },
      },
    ],
  },
  {
    id: 'cam-bmpcc-6k',
    category_id: 'cat-cinema',
    name: 'Blackmagic Pocket Cinema 6K',
    slug: 'blackmagic-pocket-cinema-6k',
    brand: 'Blackmagic',
    description:
      'Kamera sinema Super 35 EF-mount dengan perekaman internal Blackmagic RAW 12-bit 6K, layar sentuh HDR 5 inci, dan dual native ISO hingga 25.600.',
    kit_contents:
      '1x BMPCC 6K, 1x Tilta Cage + SSD Holder, 1x Samsung T5 1TB SSD, 3x Baterai NP-F970 + Power Cable, 1x Pelican Case.',
    daily_price: 480000,
    replacement_value: 35000000,
    is_active: true,
    average_rating: 4.8,
    total_units: 2,
    available_units_count: 2,
    primary_image: {
      image_url:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/62/Blackmagic_Pocket_Cinema_Camera_4K_-_3.jpg/960px-Blackmagic_Pocket_Cinema_Camera_4K_-_3.jpg',
      is_primary: true,
      alt_text: 'Blackmagic Pocket Cinema Camera 6K',
    },
    specifications: [
      { spec_name: 'Sensor', spec_value: 'Super 35 HDR (6144 x 3456)' },
      { spec_name: 'Codec', spec_value: 'Blackmagic RAW 12-Bit & ProRes 422' },
      { spec_name: 'Mount Lensa', spec_value: 'Active Canon EF Mount' },
      { spec_name: 'Dynamic Range', spec_value: '13 Stops' },
    ],
    reviews: [
      {
        id: 'rev-bmpcc-1',
        rating: 5,
        comment: 'BRAW 12-bit sangat fleksibel saat color grading di DaVinci Resolve.',
        created_at: '2026-10-25',
        user: { name: 'Kevin Tan' },
      },
    ],
  },
  {
    id: 'lens-sony-2470gm2',
    category_id: 'cat-lenses',
    name: 'Sony FE 24-70mm f/2.8 GM',
    slug: 'sony-fe-24-70mm-f28-gm',
    brand: 'Sony',
    description:
      'Lensa standar zoom flagship seri G Master untuk Sony E-mount dengan ketajaman ekstrem edge-to-edge dan aperture f/2.8 konstan di seluruh rentang fokal.',
    kit_contents:
      '1x Lensa 24-70mm GM, 1x Lens Hood, 1x Front & Rear Cap, 1x B+W UV Filter 82mm, 1x Pouch.',
    daily_price: 250000,
    replacement_value: 32000000,
    is_active: true,
    average_rating: 5.0,
    total_units: 5,
    available_units_count: 4,
    primary_image: {
      image_url:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f5/Sony_FE_24-70mm_F2.8_GM_20230506_HOF01555_RAW-Export_1.png/960px-Sony_FE_24-70mm_F2.8_GM_20230506_HOF01555_RAW-Export_1.png',
      is_primary: true,
      alt_text: 'Sony FE 24-70mm f2.8 G Master Lens',
    },
    specifications: [
      { spec_name: 'Focal Length', spec_value: '24-70mm' },
      { spec_name: 'Max Aperture', spec_value: 'f/2.8 Constant' },
      { spec_name: 'Filter Diameter', spec_value: '82mm' },
      { spec_name: 'Mount', spec_value: 'Sony E-Mount Full-Frame' },
    ],
    reviews: [
      {
        id: 'rev-gm-1',
        rating: 5,
        comment: 'Optik bersih tanpa jamur atau baret, fokus cepat dan akurat.',
        created_at: '2026-11-06',
        user: { name: 'Fajar Ramadhan' },
      },
    ],
  },
  {
    id: 'lens-canon-70200ef',
    category_id: 'cat-lenses',
    name: 'Canon EF 70-200mm f/2.8L IS II',
    slug: 'canon-ef-70-200mm-f28l-is-ii',
    brand: 'Canon',
    description:
      'Lensa telefoto seri L ikonik dengan stabilisasi optik 4-stop dan bokeh creamy berkarakter untuk portrait, wedding, konser, dan liputan olahraga.',
    kit_contents:
      '1x Lensa EF 70-200mm f/2.8L IS II, 1x Tripod Mount Ring, 1x Lens Hood, 1x Filter 77mm, 1x Pouch.',
    daily_price: 280000,
    replacement_value: 34000000,
    is_active: true,
    average_rating: 4.9,
    total_units: 3,
    available_units_count: 2,
    primary_image: {
      image_url:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9e/Canon_EF_70-200mm_F2.8_IS_II_USM_without_hood.jpg/960px-Canon_EF_70-200mm_F2.8_IS_II_USM_without_hood.jpg',
      is_primary: true,
      alt_text: 'Canon EF 70-200mm f2.8L IS II Telephoto Lens',
    },
    specifications: [
      { spec_name: 'Focal Length', spec_value: '70-200mm' },
      { spec_name: 'Image Stabilization', spec_value: 'Optical IS 4 Stops' },
      { spec_name: 'Aperture Blades', spec_value: '8 Rounded Diaphragm Blades' },
      { spec_name: 'Mount', spec_value: 'Canon EF (Kompatibel DSLR & EOS R via Adapter)' },
    ],
  },
  {
    id: 'lens-sigma-35art',
    category_id: 'cat-lenses',
    name: 'Sigma 35mm f/1.4 DG Art',
    slug: 'sigma-35mm-f14-dg-art',
    brand: 'Sigma',
    description:
      'Lensa prime wide-angle favorit untuk dokumenter, street, dan potret lingkungan dengan bukaan besar f/1.4 yang tajam dan separasi subjek menawan.',
    kit_contents:
      '1x Lensa Sigma 35mm f/1.4 Art, 1x Lens Hood, 1x Filter UV 67mm, 1x Soft Case.',
    daily_price: 160000,
    replacement_value: 13500000,
    is_active: true,
    average_rating: 4.9,
    total_units: 4,
    available_units_count: 4,
    primary_image: {
      image_url:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/49/Sigma_35mm_f1.4_DG_Art%2C_Barrel_20141016_1.jpg/960px-Sigma_35mm_f1.4_DG_Art%2C_Barrel_20141016_1.jpg',
      is_primary: true,
      alt_text: 'Sigma 35mm f1.4 DG Art Prime Lens',
    },
    specifications: [
      { spec_name: 'Focal Length', spec_value: '35mm Prime' },
      { spec_name: 'Max Aperture', spec_value: 'f/1.4' },
      { spec_name: 'Filter Diameter', spec_value: '67mm' },
      { spec_name: 'Berat', spec_value: '665 gram' },
    ],
  },
  {
    id: 'acc-dji-rsc2',
    category_id: 'cat-accessories',
    name: 'DJI Ronin RSC 2 Pro Gimbal',
    slug: 'dji-ronin-rsc2-pro',
    brand: 'DJI',
    description:
      'Gimbal stabilizer 3-axis lipat berpayload hingga 3 kg dengan layar OLED built-in, algoritma Titan Stabilization, dan baterai tahan 14 jam.',
    kit_contents:
      '1x Gimbal DJI RSC 2, 1x RavenEye Image Transmitter, 1x Focus Motor, 1x Quick-Release Plate, 1x Carrying Case.',
    daily_price: 180000,
    replacement_value: 9500000,
    is_active: true,
    average_rating: 4.8,
    total_units: 4,
    available_units_count: 3,
    primary_image: {
      image_url:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/80/DJI_Ronin_RSC2_Pro_1.jpg/960px-DJI_Ronin_RSC2_Pro_1.jpg',
      is_primary: true,
      alt_text: 'DJI Ronin RSC 2 Pro Gimbal Stabilizer',
    },
    images: [
      {
        image_url:
          'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/80/DJI_Ronin_RSC2_Pro_1.jpg/960px-DJI_Ronin_RSC2_Pro_1.jpg',
        is_primary: true,
      },
      {
        image_url:
          'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/85/DJI_Ronin_RSC2_Pro_2.jpg/960px-DJI_Ronin_RSC2_Pro_2.jpg',
        is_primary: false,
      },
    ],
    specifications: [
      { spec_name: 'Max Payload', spec_value: '3.0 kg' },
      { spec_name: 'Baterai', spec_value: 'Hingga 14 Jam Operasi (Fast Charge 18W)' },
      { spec_name: 'Desain', spec_value: 'Foldable 6 Konfigurasi' },
    ],
  },
  {
    id: 'acc-rode-mic',
    category_id: 'cat-accessories',
    name: 'Rode VideoMic GO II Directional',
    slug: 'rode-videomic-go-ii',
    brand: 'Rode',
    description:
      'Mikrofon shotgun ultra-ringan kualitas broadcast dengan output ganda 3.5mm TRS dan USB-C, tanpa membutuhkan baterai tambahan.',
    kit_contents:
      '1x Rode VideoMic GO II, 1x Helix Shockmount, 1x Foam Windshield, 1x Kabel TRS 3.5mm & USB-C.',
    daily_price: 75000,
    replacement_value: 2200000,
    is_active: true,
    average_rating: 4.9,
    total_units: 6,
    available_units_count: 5,
    primary_image: {
      image_url:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/08/Rode_VMGOII_USB_Video_Mic_GO_II_Lightweight_Directional_Microphone_02.jpg/960px-Rode_VMGOII_USB_Video_Mic_GO_II_Lightweight_Directional_Microphone_02.jpg',
      is_primary: true,
      alt_text: 'Rode VideoMic GO II Directional Microphone',
    },
    specifications: [
      { spec_name: 'Polar Pattern', spec_value: 'Supercardioid Directional' },
      { spec_name: 'Output', spec_value: '3.5mm TRS & USB-C Digital' },
      { spec_name: 'Berat', spec_value: '89 gram' },
    ],
  },
  {
    id: 'acc-aputure-led',
    category_id: 'cat-accessories',
    name: 'Aputure HR672C Studio LED Light',
    slug: 'aputure-hr672c-studio-led',
    brand: 'Aputure',
    description:
      'Lampu studio LED Bi-Color (3200K–5500K) dengan CRI 95+ dan 672 LED untuk pencahayaan wawancara, foto produk, dan produksi konten dalam ruangan.',
    kit_contents:
      '1x Panel LED Aputure HR672C, 1x Light Stand 2m, 2x Baterai NP-F970, 1x AC Adapter, 1x Remote Wireless & Tas.',
    daily_price: 150000,
    replacement_value: 4800000,
    is_active: true,
    average_rating: 4.8,
    total_units: 4,
    available_units_count: 4,
    primary_image: {
      image_url:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f0/Aputure_HR672C_LED_light_on_a_stand.jpg/960px-Aputure_HR672C_LED_light_on_a_stand.jpg',
      is_primary: true,
      alt_text: 'Aputure HR672C Bi-Color Studio LED Light',
    },
    specifications: [
      { spec_name: 'Color Temp', spec_value: '3200K - 5500K Bi-Color' },
      { spec_name: 'CRI / TLCI', spec_value: 'CRI 95+' },
      { spec_name: 'Power', spec_value: 'AC Adapter atau Dual Sony NP-F Battery' },
    ],
  },
];

export const mockCategories: Category[] = [
  { id: 'cat-all', name: 'Semua Gear', slug: 'all' },
  { id: 'cat-mirrorless', name: 'Kamera Mirrorless', slug: 'mirrorless', cameras_count: 3 },
  { id: 'cat-dslr', name: 'Kamera DSLR', slug: 'dslr', cameras_count: 2 },
  { id: 'cat-cinema', name: 'Kamera Sinema', slug: 'cinema', cameras_count: 2 },
  { id: 'cat-lenses', name: 'Lensa', slug: 'lensa', cameras_count: 3 },
  { id: 'cat-accessories', name: 'Audio, Lighting & Grip', slug: 'aksesoris', cameras_count: 3 },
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

async function hashDemoCredential(email: string, password: string): Promise<string> {
  const input = new TextEncoder().encode(`${email.toLowerCase()}:${password}`);
  const digest = await crypto.subtle.digest('SHA-256', input);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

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
    return null;
  },

  async login(email: string, password?: string): Promise<User> {
    const normalizedEmail = email.trim().toLowerCase();

    if (normalizedEmail === 'budi.pratama@example.com') {
      if (password && password !== 'Password123#') {
        throw new Error('Kata sandi salah. Untuk akun demo gunakan Password123#.');
      }
      const demoUser: User = {
        id: 'usr-customer-1',
        name: 'Budi Pratama',
        email: 'budi.pratama@example.com',
        phone: '081289123456',
        role: 'customer',
      };
      localStorage.setItem('camerarental_user', JSON.stringify(demoUser));
      return demoUser;
    }

    const registeredRaw = localStorage.getItem('camerarental_registered_users');
    if (registeredRaw) {
      try {
        const registered: Array<User & { credential_hash?: string }> = JSON.parse(registeredRaw);
        const found = registered.find((u) => u.email.toLowerCase() === normalizedEmail);
        if (found) {
          if (found.credential_hash && password) {
            const expectedHash = await hashDemoCredential(normalizedEmail, password);
            if (found.credential_hash !== expectedHash) {
              throw new Error('Kata sandi tidak sesuai.');
            }
          }
          const { credential_hash: _hash, ...safeUser } = found;
          localStorage.setItem('camerarental_user', JSON.stringify(safeUser));
          return safeUser;
        }
      } catch (err) {
        if (err instanceof Error && err.message.includes('Kata sandi')) throw err;
      }
    }

    throw new Error(
      'Akun belum terdaftar. Gunakan akun demo (budi.pratama@example.com) atau pilih tab Daftar Baru.'
    );
  },

  async register(payload: {
    name: string;
    email: string;
    phone: string;
    password: string;
  }): Promise<User> {
    const normalizedEmail = payload.email.trim().toLowerCase();
    const newUser: User = {
      id: 'usr-customer-' + Math.random().toString(36).substring(2, 6),
      name: payload.name.trim(),
      email: normalizedEmail,
      phone: payload.phone.trim(),
      role: 'customer',
    };

    try {
      const credentialHash = await hashDemoCredential(normalizedEmail, payload.password);
      const registeredRaw = localStorage.getItem('camerarental_registered_users');
      const registered: Array<User & { credential_hash?: string }> = registeredRaw
        ? JSON.parse(registeredRaw)
        : [];
      const filtered = registered.filter((u) => u.email.toLowerCase() !== normalizedEmail);
      filtered.push({ ...newUser, credential_hash: credentialHash });
      localStorage.setItem('camerarental_registered_users', JSON.stringify(filtered));
    } catch {}

    localStorage.setItem('camerarental_user', JSON.stringify(newUser));
    return newUser;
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
            'Booking BK-202611-7892 telah diverifikasi. Unit Sony Alpha A7 IV Body siap diambil di Counter Toko.',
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
