export type GiftCategory =
  | "Cozinha"
  | "Eletros"
  | "Mesa Posta"
  | "Casa & Limpeza"
  | "Cama & Banho"
  | (string & {});

export const GIFT_CATEGORIES: string[] = [
  "Cozinha",
  "Eletros",
  "Mesa Posta",
  "Casa & Limpeza",
  "Cama & Banho",
];

export interface GiftReservation {
  name: string;
  phone: string;
  reservedAt: string;
}

export interface Gift {
  _id: string;
  name: string;
  category: GiftCategory;
  exampleUrl?: string;
  isReserved: boolean;
  reservedBy?: GiftReservation | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateGiftInput {
  name: string;
  category: GiftCategory;
  exampleUrl?: string;
}

export interface UpdateGiftInput {
  action?: "reserve" | "release" | "update";
  name?: string;
  category?: GiftCategory;
  exampleUrl?: string;
  isReserved?: boolean;
  reservedBy?: {
    name: string;
    phone: string;
    reservedAt?: string | Date;
  } | null;
}

export interface ImportGiftItem {
  name: string;
  category?: string;
  exampleUrl?: string;
}

export type GiftFilterStatus = "all" | "available" | "reserved" | "mine";
