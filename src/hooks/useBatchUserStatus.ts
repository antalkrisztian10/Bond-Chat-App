import { useEffect, useState } from "react";
import { getDatabase, ref, onValue, off } from "firebase/database";

export function useBatchUserStatus(uids: string[]) {
  const [statuses, setStatuses] = useState<
    Record<string, "online" | "offline" | "unknown">
  >({});

  // Create a stable, statically checkable dependency
  const stableUids = JSON.stringify([...uids].sort());

  useEffect(() => {
    const db = getDatabase();
    const unsubscribers: (() => void)[] = [];

    const parsedUids: string[] = JSON.parse(stableUids);
    if (!parsedUids.length) {
      setStatuses({});
      return;
    }

    parsedUids.forEach((uid) => {
      if (!uid) return;
      const statusRef = ref(db, `status/${uid}/state`);
      const callback = onValue(statusRef, (snap) => {
        setStatuses((prev) => ({
          ...prev,
          [uid]:
            snap.val() === "online"
              ? "online"
              : snap.val() === "offline"
              ? "offline"
              : "unknown",
        }));
      });
      unsubscribers.push(() => off(statusRef, "value", callback));
    });

    return () => {
      unsubscribers.forEach((unsub) => unsub());
    };
  }, [stableUids]);

  return statuses;
}
