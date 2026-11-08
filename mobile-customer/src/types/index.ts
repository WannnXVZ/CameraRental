export interface Category {
  id: string;
  name: string;
  slug: string;
  cameras_count?: number;
}

export interface CameraSpecification {
  spec_name: string;
  spec_value: string;
}

export interface Review {
  id: string;
  rating: number;
  comment: string;
  created_at: string;
  user_name: string;
}

export interface Camera {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  brand: string;
  description: string;
  kit_contents: string;
  daily_price: number;
  replacement_value: number;
  image_url: string;
  is_active: boolean;
  total_units: number;
  available_units_count: number;
  average_rating: number;
  specifications: CameraSpecification[];
  reviews?: Review[];
}

export interface CartItem {
  id: string;
  camera: Camera;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  totalDays: number;
  quantity: number;
  subtotal: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'customer';
  is_ktp_verified?: boolean;
}

export interface BookingItemUnit {
  id: string;
  unit_code_snapshot: string;
  handed_over_at?: string;
  handover_condition_notes?: string;
}

export interface BookingItem {
  id: string;
  camera_id: string;
  camera_name_snapshot: string;
  daily_price_snapshot: number;
  quantity: number;
  start_date: string;
  end_date: string;
  total_days: number;
  subtotal: number;
  item_units?: BookingItemUnit[];
}

export interface Booking {
  id: string;
  booking_code: string;
  status:
    | 'pending_payment'
    | 'pending_verification'
    | 'confirmed'
    | 'ongoing'
    | 'completed'
    | 'cancelled';
  fulfillment_method: 'pickup' | 'delivery';
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  delivery_address?: string;
  rental_subtotal: number;
  delivery_fee: number;
  total_amount: number;
  start_date: string;
  end_date: string;
  expires_at: string;
  created_at: string;
  items: BookingItem[];
  payment_proof_submitted?: boolean;
  guarantee_doc_submitted?: boolean;
}
