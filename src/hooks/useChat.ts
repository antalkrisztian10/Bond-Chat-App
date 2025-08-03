import { useEffect, useState } from "react";
import { db } from "../../firebase";
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";
import type { ChatMessage } from "../types/ChatMessage";

export function useChat(chatId: string) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!chatId) return;
    setLoading(true);
    const q = query(
      collection(db, "chats", chatId, "messages"),
      orderBy("createdAt", "asc")
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        setMessages(
          snap.docs.map((doc) => ({
            id: doc.id,
            ...(doc.data() as Omit<ChatMessage, "id">),
          }))
        );
        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      }
    );
    return unsub;
  }, [chatId]);

  // For sending a message
  async function sendMessage(
    senderId: string,
    text: string,
    file?: {
      url: string;
      fileName: string;
      fileType: string;
      fileSize: number;
    }
  ) {
    await addDoc(collection(db, "chats", chatId, "messages"), {
      senderId,
      text,
      createdAt: serverTimestamp(),
      file: file || null,
    });
  }

  return { messages, loading, error, sendMessage };
}
