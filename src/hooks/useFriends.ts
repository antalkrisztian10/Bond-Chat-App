// src/hooks/useFriends.ts
import { useEffect, useState } from "react";
import { db } from "../../firebase";
import {
  collection,
  query,
  where,
  getDocs,
  type DocumentData,
} from "firebase/firestore";
import type { UserProfile } from "../types/UserProfile";

export function useFriends(friendIds: string[]) {
  const [friends, setFriends] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!friendIds || friendIds.length === 0) {
      setFriends([]);
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const batches = chunk(friendIds, 10); // Firebase limit for `in` is 10
        const allProfiles: UserProfile[] = [];

        for (const batch of batches) {
          const q = query(
            collection(db, "users"),
            where("__name__", "in", batch)
          );

          const snapshot = await getDocs(q);

          const batchProfiles: UserProfile[] = snapshot.docs
            .map((doc) => {
              const data = doc.data() as DocumentData;
              if (!data) return null;

              return {
                id: doc.id,
                displayName: data.displayName,
                email: data.email,
                username: data.username,
                birthday: data.birthday,
                createdAt: data.createdAt,
                friends: data.friends,
                incomingRequests: data.incomingRequests,
                outgoingRequests: data.outgoingRequests,
                photoURL: data.photoURL, // <-- ADD THIS LINE
              } as UserProfile;
            })
            .filter((profile): profile is UserProfile => profile !== null);

          allProfiles.push(...batchProfiles);
        }

        if (!cancelled) {
          setFriends(allProfiles);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err as Error);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [friendIds]);

  return { friends, loading, error };
}

// Utility function to split array into chunks
function chunk<T>(array: T[], size: number): T[][] {
  const result: T[][] = [];
  for (let i = 0; i < array.length; i += size) {
    result.push(array.slice(i, i + size));
  }
  return result;
}
