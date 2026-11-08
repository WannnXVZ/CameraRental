export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  cameras_count?: number;
}

export interface CameraSpecification {
  id?: string;
  spec_name: string;
  spec_value: string;
}

export interface CameraImage {
  id?: string;
  image_url: string;
  is_primary: boolean;
  alt_text?: string;
}

export interface Review {
  id: string;
  rating: number;
  comment: string;
  created_at: string;
  user?: {
    name: string;
  };
}

export interface Camera {
  id: string;
  category_id: string;
  category?: Category;
  name: string;
  slug: string;
  brand: string;
  description?: string;
  kit_contents?: string;
  daily_price: number;
  replacement_value?: number;
  is_active: boolean;
  images?: CameraImage[];
  primary_image?: CameraImage;
  specifications?: CameraSpecification[];
  reviews?: Review[];
  total_units?: number;
  available_units_count?: number;
  average_rating?: number;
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
  phone?: string;
  role: 'customer' | 'admin';
  avatar_url?: string;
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
  review?: Review;
}

export interface PaymentProof {
  id: string;
  transfer_amount: number;
  transfer_date: string;
  sender_name: string;
  sender_bank: string;
  review_status: 'pending' | 'accepted' | 'rejected';
  rejection_reason?: string;
}

export interface Payment {
  id: string;
  status: 'waiting' | 'submitted' | 'verified' | 'rejected' | 'refunded';
  amount_due: number;
  method_snapshot?: {
    provider_name: string;
    account_number: string;
    account_holder: string;
  };
  proof?: PaymentProof;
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
  delivery_address_snapshot?: {
    label: string;
    full_address: string;
    city: string;
  };
  rental_subtotal: number;
  delivery_fee: number;
  total_amount: number;
  start_date: string;
  end_date: string;
  expires_at: string;
  items: BookingItem[];
  payment?: Payment;
  created_at: string;
}

export interface InAppNotification {
  id: string;
  data: {
    title: string;
    message: string;
    action_url?: string;
    type: string;
  };
  read_at: string | null;
  created_at: string;
}
