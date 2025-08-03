import { useEffect, useState, useContext } from "react";
import { db } from "../../firebase";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { UserContext } from "../context/UserContext";
import type { Chat } from "../types/Chat"; // adjust path if needed

export function useUserChats(currentChatId?: string) {
  const { uid } = useContext(UserContext);
  const [chats, setChats] = useState<Chat[]>([]);

  useEffect(() => {
    if (!uid) {
      setChats([]);
      return;
    }
    const q = query(
      collection(db, "chats"),
      where("members", "array-contains", uid)
    );
    const unsub = onSnapshot(q, (snap) => {
      setChats(
        snap.docs.map((doc) => ({
          id: doc.id,
          ...(doc.data() as Omit<Chat, "id">),
          active: doc.id === currentChatId,
        }))
      );
    });
    return unsub;
  }, [uid, currentChatId]);

  return chats;
}
