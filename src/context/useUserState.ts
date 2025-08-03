import { useState, useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../../firebase";
import type { UserProfile } from "../types/UserProfile";

export function useUserState() {
  const [uid, setUid] = useState<string | null | undefined>(undefined); // undefined = still loading
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    return onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUid(user.uid);
        const snap = await getDoc(doc(db, "users", user.uid));
        const data = snap.data();
        setProfile(data ? (data as UserProfile) : null);
      } else {
        setUid(null);
        setProfile(null);
      }
    });
  }, []);

  return { uid, profile };
}
