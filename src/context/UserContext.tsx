import { createContext, useEffect, useState, type ReactNode } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "../../firebase";
import { auth } from "../../firebase";
import type { UserProfile } from "../types/UserProfile";

// Create context
// eslint-disable-next-line react-refresh/only-export-components
export const UserContext = createContext<{
  uid: string | null;
  profile: UserProfile | null;
}>({
  uid: null,
  profile: null,
});

// Create provider component
export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [uid, setUid] = useState<string | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    const unsubscribeAuth = auth.onAuthStateChanged((user) => {
      setUid(user ? user.uid : null);
    });
    return unsubscribeAuth;
  }, []);

  useEffect(() => {
    if (!uid) {
      setProfile(null);
      return;
    }
    const unsubscribeProfile = onSnapshot(doc(db, "users", uid), (snap) => {
      if (snap.exists()) {
        setProfile({
          id: snap.id,
          ...(snap.data() as Omit<UserProfile, "id">),
        });
      } else {
        setProfile(null);
      }
    });
    return unsubscribeProfile;
  }, [uid]);

  return (
    <UserContext.Provider value={{ uid, profile }}>
      {children}
    </UserContext.Provider>
  );
};
