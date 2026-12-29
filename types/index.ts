export type InquiryStatus =
  | "New"
  | "Contacted"
  | "Discussion"
  | "Proposal Sent"
  | "Confirmed"
  | "Rejected";

export type AppointmentStatus =
  | "Pending"
  | "Confirmed"
  | "Completed"
  | "Cancelled"
  | "Rejected";

export type MeetingMethod = "Google Meet" | "Phone Call" | "WhatsApp";

export interface Inquiry {
  id: string;
  inquiry_number: string;
  full_name: string;
  email: string;
  phone: string;
  company: string | null;
  service: string;
  project_title: string;
  description: string;
  budget: string | null;
  timeline: string | null;
  reference_url: string | null;
  additional_notes: string | null;
  status: InquiryStatus;
  internal_notes: string | null;
  archived: boolean;
  created_at: string;
  updated_at: string;
}

export interface Appointment {
  id: string;
  booking_number: string;
  customer_name: string;
  email: string;
  phone: string;
  company: string | null;
  service: string;
  project_description: string | null;
  appointment_date: string;
  start_time: string;
  end_time: string;
  timezone: string;
  meeting_method: MeetingMethod;
  meeting_link: string | null;
  status: AppointmentStatus;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: string;
  name: string;
  client_name: string | null;
  description: string | null;
  status: "Planning" | "Active" | "On Hold" | "Completed" | "Cancelled";
  progress: number;
  start_date: string | null;
  due_date: string | null;
  created_at: string;
}

export interface ServiceRecord {
  id: string;
  slug: string;
  title: string;
  tagline: string | null;
  description: string | null;
  icon: string | null;
  published: boolean;
  sort_order: number;
  created_at: string;
}

export interface PortfolioItem {
  id: string;
  title: string;
  slug: string | null;
  category: string | null;
  summary: string | null;
  description: string | null;
  image_url: string | null;
  project_url: string | null;
  tech_stack: string[];
  featured: boolean;
  published: boolean;
  created_at: string;
}

export interface AvailabilityRow {
  id: string;
  day_of_week: number | null;
  is_working: boolean;
  start_time: string;
  end_time: string;
  slot_minutes: number;
  blocked_date: string | null;
  reason: string | null;
}

export interface SiteSetting {
  key: string;
  value: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  email: string | null;
  full_name: string | null;
  role: "admin" | "staff";
  created_at: string;
}

export interface DayAvailability {
  date: string;
  slots: { start: string; end: string; label: string }[];
}
