import { useEffect, useState } from "react";
import { db } from "../../firebase";
import { doc, onSnapshot } from "firebase/firestore";
import type { UserProfile } from "../types/UserProfile";

export function useBatchUserProfiles(uids: string[]) {
  const [profiles, setProfiles] = useState<Record<string, UserProfile | null>>(
    {}
  );

  const stableUids = JSON.stringify([...uids].sort());

  useEffect(() => {
    const unsubscribers: (() => void)[] = [];
    const parsedUids: string[] = JSON.parse(stableUids);
    parsedUids.forEach((uid) => {
      if (!uid) return;
      const unsub = onSnapshot(doc(db, "users", uid), (snap) => {
        setProfiles((prev) => ({
          ...prev,
          [uid]: snap.exists()
            ? { id: snap.id, ...(snap.data() as Omit<UserProfile, "id">) }
            : null,
        }));
      });
      unsubscribers.push(unsub);
    });
    return () => unsubscribers.forEach((unsub) => unsub());
  }, [stableUids]);

  return profiles; // { uid: UserProfile | null }
}
