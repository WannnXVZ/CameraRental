export type BookingStatus =
  'pending_payment' | 'pending_verification' | 'confirmed' | 'ongoing' | 'completed' | 'cancelled';

export type UnitStatus = 'available' | 'booked' | 'in_use' | 'maintenance' | 'retired' | 'lost';

export type PaymentStatus = 'waiting' | 'submitted' | 'verified' | 'rejected' | 'refunded';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'admin';
  assigned_counter?: string;
}

export interface DashboardMetrics {
  total_revenue_all_time: number;
  total_revenue_this_month: number;
  total_revenue_today: number;
  active_rentals_count: number;
  pending_payments_count: number;
  pending_documents_count: number;
  returns_due_today_count: number;
  overdue_returns_count: number;
  overall_unit_utilization_rate: number;
}

export interface RevenueChartPoint {
  date: string; // YYYY-MM-DD
  label: string; // e.g. "02 Nov"
  revenue: number;
  bookings_count: number;
}

export interface PopularCameraMetric {
  camera_id: string;
  name: string;
  brand: string;
  rentals_count: number;
  revenue_generated: number;
}

export interface InventoryStatusBreakdown {
  status: UnitStatus;
  label: string;
  count: number;
  color: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  cameras_count?: number;
}

export interface CameraUnit {
  id: string;
  camera_id: string;
  unit_code: string; // e.g. "CAM-SNY-A7M4-01"
  serial_number: string;
  status: UnitStatus;
  condition_notes?: string;
  shutter_count?: number;
  last_maintenance_at?: string;
}

export interface Camera {
  id: string;
  category_id: string;
  category_name?: string;
  name: string;
  slug: string;
  brand: string;
  daily_price: number;
  replacement_value: number;
  is_active: boolean;
  total_units: number;
  available_units_count: number;
  units?: CameraUnit[];
}

export interface PaymentProof {
  id: string;
  booking_id: string;
  transfer_amount: number;
  transfer_date: string;
  sender_name: string;
  sender_bank: string;
  proof_file_url: string;
  review_status: 'pending' | 'accepted' | 'rejected';
  rejection_reason?: string;
}

export interface GuaranteeDoc {
  id: string;
  booking_id: string;
  customer_name: string;
  document_type: string;
  document_number: string;
  document_file_url: string;
  verification_status: 'pending' | 'verified' | 'rejected';
  rejection_reason?: string;
}

export interface BookingItemUnit {
  id: string;
  camera_unit_id: string;
  unit_code_snapshot: string;
  handed_over_at?: string;
  handover_notes?: string;
  returned_at?: string;
  return_condition?: 'good' | 'minor_damage' | 'major_damage' | 'lost';
  return_notes?: string;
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
  status: BookingStatus;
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
  penalty_total?: number;
  total_amount: number;
  start_date: string;
  end_date: string;
  expires_at: string;
  created_at: string;
  payment_proof?: PaymentProof;
  guarantee_doc?: GuaranteeDoc;
  items: BookingItem[];
}

export interface SystemSettings {
  store_name: string;
  store_address: string;
  operating_hours_start: string; // e.g. "08:00"
  operating_hours_end: string; // e.g. "21:00"
  payment_timeout_minutes: number;
  overdue_grace_minutes: number;
  late_penalty_hourly_percentage: number;
  damage_compensation_base_rate: number;
}
