// Email module ke TypeScript types (booking confirmation email aur PDF dono ke liye)

// Email/PDF me dikhne wali ek detail, e.g. "Travel date" = "Monday, 14 December 2026"
export interface DetailField {
  label: string;
  value: string;
  // true ho to PDF me poori line leti hai (lambe address / note ke liye)
  wide?: boolean;
}

// Ek section, e.g. "Journey information" aur uski saari details
export interface DetailSection {
  title: string;
  fields: DetailField[];
}

// Price breakdown ki ek row, amount pehle se format hoti hai (e.g. "£10.00")
export interface PriceRow {
  label: string;
  amount: string;
}

// Email ke saath jane wali file: PDF (content) ya logo (path + cid, email ke andar dikhta hai)
export interface EmailAttachment {
  filename: string;
  content?: Buffer;
  path?: string;
  cid?: string;
}
