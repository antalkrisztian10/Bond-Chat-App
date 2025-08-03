// src/types/UserProfile.ts

export interface UserProfile {
  id: string;
  displayName: string;
  email: string;
  username: string;
  birthday: {
    day: string;
    month: string;
    year: string;
  };
  createdAt: Date;
  friends?: string[];
  incomingRequests?: string[];
  outgoingRequests?: string[];
  status?: string; // 👈 Presence!
  publicKey?: string; // RSA public key for encryption
  photoURL?: string;
}
