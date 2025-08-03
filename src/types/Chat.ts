import type { Timestamp } from "firebase/firestore";

export interface Chat {
  id: string;
  members: string[];
  type: string;
  lastMessage?: string;
  createdAt?: Timestamp;
  // [key: string]: unknown; // optional, only if you want flexible fields
}
