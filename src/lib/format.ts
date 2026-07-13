export function formatPrice(price: number) {
  if (price >= 1_000_000) {
    const millions = price / 1_000_000;
    return `฿${millions % 1 === 0 ? millions.toFixed(0) : millions.toFixed(2)} ล้าน`;
  }
  return `฿${price.toLocaleString("th-TH")}`;
}

export const PROVINCES = [
  "ปทุมธานี",
  "กรุงเทพมหานคร",
  "นนทบุรี",
  "สมุทรปราการ",
  "เชียงใหม่",
  "เชียงราย",
  "ชลบุรี",
  "ระยอง",
  "ภูเก็ต",
  "ขอนแก่น",
  "นครราชสีมา",
];

export const LISTING_TYPE_LABEL: Record<string, string> = {
  sale: "ขาย",
  rent: "เช่า",
};

export const PROPERTY_TYPE_LABEL: Record<string, string> = {
  house: "บ้านเดี่ยว",
  condo: "คอนโด",
  townhouse: "ทาวน์เฮาส์",
  land: "ที่ดิน",
  apartment: "อพาร์ตเมนต์",
  commercial: "อาคารพาณิชย์",
};

export const PROPERTY_STATUS_LABEL: Record<string, string> = {
  available: "พร้อมขาย",
  reserved: "จอง/รอโอน",
  sold: "ขายแล้ว",
};
