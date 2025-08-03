import { useActiveFriends } from "../hooks/useActiveFriends";
import { useContext } from "react";
import { UserContext } from "../context/UserContext";
import { useBatchUserStatus } from "../hooks/useBatchUserStatus"; // <-- batch hook
import { useCreateOrJoinChat } from "../hooks/useCreateOrJoinChat";

interface ActiveFriendsBarProps {
  onSelectChat?: (chatId: string) => void;
}

export default function ActiveFriendsBar({
  onSelectChat,
}: ActiveFriendsBarProps) {
  const { profile } = useContext(UserContext);
  const { createOrJoinChat } = useCreateOrJoinChat();
  const friendIds = profile?.friends ?? [];
  const friends = useActiveFriends(friendIds);
  const friendUids = friends.map((f) => f.id);
  const statuses = useBatchUserStatus(friendUids);

  // Only show friends who are truly online in RTDB
  const onlineFriends = friends.filter(
    (friend) => statuses[friend.id] === "online"
  );

  // Handle clicking on a friend avatar
  const handleFriendClick = async (friendId: string) => {
    if (!onSelectChat) return; // Do nothing if no handler is provided

    const chatId = await createOrJoinChat(friendId);
    if (chatId) {
      onSelectChat(chatId);
    }
  };

  if (!onlineFriends.length) return null;

  return (
    <div className="flex items-center overflow-x-auto whitespace-nowrap pb-1 scrollbar-hide space-x-2 sm:space-x-3 py-2 sm:py-3 px-3 sm:px-4 bg-violet-50/80 backdrop-blur-sm">
      <div className="flex-shrink-0 text-xs sm:text-sm font-medium text-violet-600 pr-2">
        Online:
      </div>
      {onlineFriends.map((friend) => (
        <button
          key={friend.id}
          onClick={() => handleFriendClick(friend.id)}
          className="flex-shrink-0 w-7 h-7 sm:w-9 sm:h-9 bg-green-200 border-2 border-green-500 rounded-full flex items-center justify-center text-sm sm:text-lg font-bold text-green-800 shadow-sm transition transform hover:scale-110 active:scale-95 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-green-500"
          title={`Chat with ${friend.displayName}`}
          aria-label={`Chat with ${friend.displayName}`}
        >
          {friend.photoURL ? (
            <img
              src={friend.photoURL}
              alt={friend.displayName}
              className="w-full h-full rounded-full object-cover"
            />
          ) : (
            friend.displayName[0]
          )}
        </button>
      ))}
    </div>
  );
}
