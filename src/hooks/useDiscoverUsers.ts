import { useEffect, useState, useContext } from "react";
import { db } from "../../firebase";
import { collection, query, onSnapshot } from "firebase/firestore";
import { UserContext } from "../context/UserContext";
import type { UserProfile } from "../types/UserProfile";

export function useDiscoverUsers() {
  const { uid, profile } = useContext(UserContext);
  const [users, setUsers] = useState<UserProfile[]>([]);

  useEffect(() => {
    if (!uid || !profile) return;
    const q = query(collection(db, "users"));
    const unsub = onSnapshot(q, (snap) => {
      setUsers(
        snap.docs
          .map((doc) => ({
            id: doc.id,
            ...(doc.data() as Omit<UserProfile, "id">),
          }))
          .filter(
            (user) =>
              user.id !== uid &&
              !(profile.friends || []).includes(user.id) &&
              !(profile.outgoingRequests || []).includes(user.id) &&
              !(profile.incomingRequests || []).includes(user.id)
          )
      );
    });
    return unsub;
  }, [uid, profile]);

  return users;
}
