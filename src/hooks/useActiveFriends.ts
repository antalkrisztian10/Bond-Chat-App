import { useEffect, useState, useRef } from "react";
import { db } from "../../firebase";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import type { UserProfile } from "../types/UserProfile";

// Simple shallow compare function for arrays
function arraysEqual(a: string[], b: string[]) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

export function useActiveFriends(friendIds: string[] = []) {
  const [activeFriends, setActiveFriends] = useState<UserProfile[]>([]);
  const prevFriendIdsRef = useRef<string[]>([]);

  useEffect(() => {
    // Avoid unnecessary effect runs if friendIds did not change in content
    if (arraysEqual(prevFriendIdsRef.current, friendIds)) return;
    prevFriendIdsRef.current = friendIds;

    if (!friendIds.length) {
      setActiveFriends([]);
      return;
    }

    const q = query(
      collection(db, "users"),
      where("status", "==", "online"),
      where("__name__", "in", friendIds.slice(0, 10)) // Firestore 'in' max 10
    );

    const unsub = onSnapshot(q, (snap) => {
      setActiveFriends(
        snap.docs.map((doc) => ({
          id: doc.id,
          ...(doc.data() as Omit<UserProfile, "id">),
        }))
      );
    });

    return unsub;
  }, [friendIds]);

  return activeFriends;
}
