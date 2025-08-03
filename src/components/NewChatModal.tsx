import { useState, useEffect, useContext, useMemo } from "react";
import { db } from "../../firebase";
import { collection, query, where, getDocs } from "firebase/firestore";
import { UserContext } from "../context/UserContext";
import { useCreateOrJoinChat } from "../hooks/useCreateOrJoinChat";
import type { UserProfile } from "../types/UserProfile";

interface NewChatModalProps {
  onClose: () => void;
  onSelectChat: (chatId: string) => void;
}

export default function NewChatModal({
  onClose,
  onSelectChat,
}: NewChatModalProps) {
  const { uid, profile } = useContext(UserContext);
  const friendIds = useMemo(() => profile?.friends ?? [], [profile]);

  const [search, setSearch] = useState("");
  const [friends, setFriends] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!friendIds.length) {
      setFriends([]);
      return;
    }
    setLoading(true);
    const fetchFriends = async () => {
      const batches = [];
      for (let i = 0; i < friendIds.length; i += 10) {
        const batchIds = friendIds.slice(i, i + 10);
        const q = query(
          collection(db, "users"),
          where("__name__", "in", batchIds)
        );
        batches.push(getDocs(q));
      }
      const results = await Promise.all(batches);
      setFriends(
        results.flatMap((r) =>
          r.docs.map((doc) => ({
            ...(doc.data() as UserProfile),
            id: doc.id,
          }))
        )
      );
      setLoading(false);
    };
    fetchFriends();
  }, [friendIds]);

  const filtered = friends.filter((f) =>
    f.displayName?.toLowerCase().includes(search.toLowerCase())
  );

  const { createOrJoinChat } = useCreateOrJoinChat();

  async function handleSelectFriend(friend: UserProfile) {
    if (!uid || !friend.id) return;

    const chatId = await createOrJoinChat(friend.id);

    if (chatId) {
      onSelectChat(chatId);
      onClose();
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="w-80 bg-violet-800 rounded-2xl shadow-2xl border border-violet-700 p-4 flex flex-col"
        style={{ minHeight: 320 }}
      >
        <div className="mb-4">
          <input
            type="text"
            className="w-full rounded-full px-4 py-2 bg-violet-700 placeholder-violet-300 text-white focus:outline-none focus:ring-2 focus:ring-fuchsia-500"
            placeholder="Search friends..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="text-center text-violet-300">Loading friends…</div>
          ) : filtered.length === 0 ? (
            <div className="text-center text-violet-300">No friends found</div>
          ) : (
            <ul className="space-y-2">
              {filtered.map((friend) => (
                <li
                  key={friend.id}
                  className="flex items-center bg-violet-700 rounded-xl p-3 cursor-pointer hover:bg-fuchsia-500 transition"
                  onClick={() => handleSelectFriend(friend)}
                >
                  {friend.photoURL ? (
                    <img
                      src={friend.photoURL}
                      alt={friend.displayName}
                      className="w-8 h-8 rounded-full object-cover border-2 border-fuchsia-300 mr-3"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-fuchsia-500 flex items-center justify-center text-white font-bold text-lg mr-3">
                      {friend.displayName[0]}
                    </div>
                  )}
                  <span className="font-semibold text-white">
                    {friend.displayName}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <button
          onClick={onClose}
          className="mt-4 text-violet-300 hover:text-white text-lg self-end"
        >
          Close
        </button>
      </div>
    </div>
  );
}
