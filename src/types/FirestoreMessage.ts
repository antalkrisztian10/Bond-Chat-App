import { Timestamp } from "firebase/firestore";

export interface FirestoreMessage {
  id: string;
  senderId: string;
  text: string;
  type: "text";
  createdAt: Timestamp;
}
