import { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "../../firebase";
import type { UserProfile } from "../types/UserProfile";

export function useChatFriendProfiles(
  chats: { id: string; members: string[]; type: string }[],
  currentUid: string
) {
  const [profiles, setProfiles] = useState<Record<string, UserProfile | null>>(
    {}
  );

  useEffect(() => {
    // Unsubscribe from all previous listeners
    const unsubs: (() => void)[] = [];
    const newProfiles: Record<string, UserProfile | null> = {};

    chats.forEach((chat) => {
      if (
        chat.type === "direct" &&
        Array.isArray(chat.members) &&
        chat.members.length === 2 &&
        currentUid
      ) {
        const friendUid = chat.members.find((id) => id !== currentUid);
        if (!friendUid) {
          newProfiles[chat.id] = null;
          return;
        }
        const unsub = onSnapshot(doc(db, "users", friendUid), (snap) => {
          newProfiles[chat.id] = snap.exists()
            ? { id: snap.id, ...(snap.data() as Omit<UserProfile, "id">) }
            : null;
          setProfiles((prev) => ({ ...prev, [chat.id]: newProfiles[chat.id] }));
        });
        unsubs.push(unsub);
      }
    });

    return () => {
      unsubs.forEach((u) => u());
    };
  }, [chats, currentUid]);

  return profiles; // profiles[chat.id] = UserProfile | null
}
