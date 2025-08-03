// src/hooks/useCreateOrJoinChat.ts
import { useContext } from "react";
import { UserContext } from "../context/UserContext";
import { db } from "../../firebase";
import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";

export function useCreateOrJoinChat() {
  const { uid } = useContext(UserContext);

  /**
   * Creates a new chat with a friend or joins an existing one
   * @param friendId The ID of the friend to create a chat with
   * @returns The ID of the chat that was created or joined
   */
  const createOrJoinChat = async (friendId: string): Promise<string | null> => {
    if (!uid || !friendId) return null;

    try {
      // First, try to find an existing chat between these two users
      const q = query(
        collection(db, "chats"),
        where("type", "==", "direct"),
        where("members", "in", [
          [uid, friendId],
          [friendId, uid],
        ])
      );

      const snap = await getDocs(q);

      // If a chat already exists, return its ID
      if (!snap.empty) {
        return snap.docs[0].id;
      }

      // Otherwise create a new chat
      const newChat = await addDoc(collection(db, "chats"), {
        type: "direct",
        members: [uid, friendId],
        createdAt: serverTimestamp(),
        lastMessage: "",
      });

      return newChat.id;
    } catch (error) {
      console.error("Error creating or joining chat:", error);
      return null;
    }
  };

  return { createOrJoinChat };
}
