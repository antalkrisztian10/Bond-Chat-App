import { useEffect, useState, useContext } from "react";
import { db } from "../../firebase";
import { doc, onSnapshot } from "firebase/firestore";
import { UserContext } from "../context/UserContext";
import type { UserProfile } from "../types/UserProfile";

export function useIncomingRequests() {
  const { uid } = useContext(UserContext); // get UID, not profile!
  const [requests, setRequests] = useState<UserProfile[]>([]);

  useEffect(() => {
    if (!uid) {
      setRequests([]);
      return;
    }
    const unsub = onSnapshot(doc(db, "users", uid), async (snap) => {
      const data = snap.data();
      const incoming = data?.incomingRequests || [];
      if (!incoming.length) {
        setRequests([]);
        return;
      }
      // Get profiles of each sender
      const userSnaps = await Promise.all(
        incoming.map((friendId: string) =>
          // returns a promise for each getDoc
          import("firebase/firestore").then((firestore) =>
            firestore.getDoc(doc(db, "users", friendId))
          )
        )
      );
      setRequests(
        userSnaps
          .filter((snap) => snap.exists())
          .map((snap) => ({
            id: snap.id,
            ...(snap.data() as Omit<UserProfile, "id">),
          }))
      );
    });
    return unsub;
  }, [uid]);

  return requests;
}
