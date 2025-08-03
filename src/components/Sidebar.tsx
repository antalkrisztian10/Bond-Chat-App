import { useUserChats } from "../hooks/useUserChats";
import { useContext } from "react";
import { UserContext } from "../context/UserContext";
import { useChatFriendProfiles } from "../hooks/useChatFriendProfiles"; // <-- Make sure you have this hook!

interface SidebarProps {
  onNewChatClick: () => void;
  onSelectChat: (chatId: string) => void;
  currentChatId: string | null;
}

export default function Sidebar({
  onNewChatClick,
  onSelectChat,
  currentChatId,
}: SidebarProps) {
  const chats = useUserChats(currentChatId ?? undefined);
  const { uid } = useContext(UserContext);
  const friendProfiles = useChatFriendProfiles(chats, uid || "");

  return (
    <aside className="w-64 bg-violet-800 text-white flex flex-col h-full shadow-lg">
      <div className="px-4 pt-4">
        <button
          className="w-full bg-fuchsia-500 hover:bg-fuchsia-600 rounded-full p-2 mb-4 transition flex items-center justify-center transform hover:scale-105 hover:shadow-xl duration-200"
          title="Create New"
          onClick={onNewChatClick}
        >
          <span className="text-lg">+ Create New</span>
        </button>
      </div>
      <div className="flex items-center justify-between px-4 py-4 border-b border-violet-700">
        <span className="font-bold text-xl">Chat</span>
      </div>
      <div className="px-4 py-2 flex-1 overflow-y-auto">
        <ul className="space-y-4">
          {chats.map((chat) => {
            let displayName = "Chat";
            let displayLetter = "?";
            let profile;

            if (
              chat.type === "direct" &&
              Array.isArray(chat.members) &&
              chat.members.length === 2 &&
              uid
            ) {
              profile = friendProfiles[chat.id];
              const friendUid = chat.members.find((id) => id !== uid);
              displayName = profile?.displayName || friendUid || "Chat";
              displayLetter = displayName[0]?.toUpperCase() || "?";
            }

            return (
              <li
                key={chat.id}
                className={`flex items-center bg-white rounded-2xl shadow p-3 cursor-pointer transition relative ${
                  currentChatId === chat.id
                    ? "border-l-4 border-fuchsia-500"
                    : ""
                }`}
                onClick={() => onSelectChat(chat.id)}
              >
                {/* Avatar */}
                {profile?.photoURL ? (
                  <img
                    src={profile.photoURL}
                    alt={displayName}
                    className="w-10 h-10 rounded-full object-cover border-2 border-violet-200 mr-3"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-violet-400 flex items-center justify-center text-white font-bold text-lg mr-3">
                    {displayLetter}
                  </div>
                )}
                <div className="flex flex-col flex-1">
                  <span className="font-bold text-violet-800">
                    {displayName}
                  </span>
                  <span className="text-xs text-gray-500 mt-1">
                    {chat.lastMessage ?? ""}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </aside>
  );
}
