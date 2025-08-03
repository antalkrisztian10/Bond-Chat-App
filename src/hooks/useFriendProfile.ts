import { useEffect, useState, useContext } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../firebase";
import { UserContext } from "../context/UserContext";
import type { UserProfile } from "../types/UserProfile";

export function useFriendProfile(chatId: string | null) {
  const { uid } = useContext(UserContext);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    if (!chatId || !uid) return setProfile(null);

    const getFriend = async () => {
      const chatDoc = await getDoc(doc(db, "chats", chatId));
      if (!chatDoc.exists()) return setProfile(null);
      const chatData = chatDoc.data();
      if (!chatData?.members) return setProfile(null); // <-- fixed here
      const friendId = chatData.members.find((id: string) => id !== uid); // <-- fixed here
      if (!friendId) return setProfile(null);
      const friendSnap = await getDoc(doc(db, "users", friendId));
      if (!friendSnap.exists()) return setProfile(null);
      setProfile({
        id: friendId,
        ...(friendSnap.data() as Omit<UserProfile, "id">),
      });
    };

    getFriend();
  }, [chatId, uid]);

  return profile;
}
