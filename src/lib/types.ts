export type ListingType = "sale" | "rent";
export type PropertyType = "house" | "condo" | "townhouse" | "land" | "apartment" | "commercial";
export type PropertyStatus = "available" | "reserved" | "sold";
export type LeadStatus = "new" | "contacted" | "closed";
export type BookingStatus = "pending" | "confirmed" | "cancelled" | "done";

export type Property = {
  id: string;
  agent_id: string;
  title: string;
  slug: string;
  description: string | null;
  listing_type: ListingType;
  property_type: PropertyType;
  price: number;
  province: string;
  district: string | null;
  address: string | null;
  lat: number | null;
  lng: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  area_sqm: number | null;
  video_url: string | null;
  tour_360_url: string | null;
  status: PropertyStatus;
  created_at: string;
};

export type PropertyPhoto = {
  id: string;
  property_id: string;
  url: string;
  display_order: number;
  created_at: string;
};

export type Lead = {
  id: string;
  agent_id: string;
  property_id: string | null;
  name: string;
  phone: string;
  email: string | null;
  message: string | null;
  status: LeadStatus;
  created_at: string;
};

export type ViewingBooking = {
  id: string;
  agent_id: string;
  property_id: string;
  name: string;
  phone: string;
  email: string | null;
  requested_at: string;
  note: string | null;
  status: BookingStatus;
  created_at: string;
};
