/**
 * Shared Type Definitions for Camera Rental Platform
 * Used across Customer Web, Admin Dashboard, and Mobile App
 */

export type UserRole = 'customer' | 'admin';

export type BookingStatus =
  | 'pending_payment'
  | 'verified'
  | 'ready_for_pickup'
  | 'active'
  | 'returned'
  | 'inspecting'
  | 'completed'
  | 'cancelled';

export type PaymentStatus = 'pending' | 'under_review' | 'paid' | 'rejected' | 'refunded';

export type OperationalStatus = 'active' | 'maintenance' | 'retired';

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data: T;
  errors?: Record<string, string[]>;
}
