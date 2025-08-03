// src/hooks/useUserProfile.ts
import { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "../../firebase";
import type { UserProfile } from "../types/UserProfile";

export function useUserProfile(userId?: string) {
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    if (!userId) return setProfile(null);
    const unsub = onSnapshot(doc(db, "users", userId), (snap) => {
      setProfile(
        snap.exists()
          ? { id: snap.id, ...(snap.data() as Omit<UserProfile, "id">) }
          : null
      );
    });
    return unsub;
  }, [userId]);

  return profile;
}
