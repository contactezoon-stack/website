export interface CustomerRep {
  id: string;
  name: string;
  nameEn: string;
  role: string;
  phone: string;
  displayPhone: string;
  whatsapp: string;
}

export const REPS: CustomerRep[] = [
  {
    id: "rep-manar",
    name: "أ. محمد",
    nameEn: "Mr. Mohammed",
    role: "خدمة العملاء والمبيعات",
    phone: "0532986666",
    displayPhone: "053 298 6666",
    whatsapp: "966532986666",
  },
  {
    id: "rep-yasmin",
    name: "أ. علا",
    nameEn: "Ms. Ola",
    role: "خدمة العملاء والمبيعات",
    phone: "0532999721",
    displayPhone: "053 299 9721",
    whatsapp: "966532999721",
  },
  {
    id: "rep-wasmiyah",
    name: "أ. خديجة",
    nameEn: "Ms. Khadijah",
    role: "خدمة العملاء والمبيعات",
    phone: "0532986666",
    displayPhone: "053 298 6666",
    whatsapp: "966532986666",
  },
  {
    id: "rep-kholoud",
    name: "أ. خالد",
    nameEn: "Mr. Khaled",
    role: "خدمة العملاء والمبيعات",
    phone: "0532999721",
    displayPhone: "053 299 9721",
    whatsapp: "966532999721",
  },
];
