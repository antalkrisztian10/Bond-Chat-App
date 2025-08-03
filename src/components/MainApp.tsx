import { useState, useContext } from "react";
import VerticalNavBar from "./VerticalNavBar";
import Sidebar from "./Sidebar";
import ActiveFriendsBar from "./ActiveFriendsBar";
import ChatHeader from "./ChatHeader";
import ChatMessages from "./ChatMessages";
import ChatInput from "./ChatInput";
import ChatDetailsPanel from "./ChatDetailsPanel";
import SettingsModal from "./SettingsModal";
import NewChatModal from "./NewChatModal";
import { usePresence } from "../hooks/usePresence";
import { useFriendProfile } from "../hooks/useFriendProfile";
import { useDiscoverUsers } from "../hooks/useDiscoverUsers";
import { sendFriendRequest } from "../hooks/useSendFriendRequest";
import { UserContext } from "../context/UserContext";
import { useIncomingRequests } from "../hooks/useIncomingRequests";
import { useUserChats } from "../hooks/useUserChats";
import { useChatFriendProfiles } from "../hooks/useChatFriendProfiles";
import { useCurrentUserFriends } from "../hooks/useCurrentUserFriends";
import {
  acceptFriendRequest,
  rejectFriendRequest,
} from "../hooks/useHandleFriendRequest";

export default function MainApp() {
  usePresence();
  const [showDetails, setShowDetails] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showNewChat, setShowNewChat] = useState(false);
  const [activeLayout, setActiveLayout] = useState<
    "chat" | "notifications" | "addFriend"
  >("chat");

  const [chatId, setChatId] = useState<string | null>(null);

  const incomingRequests = useIncomingRequests();

  const [friendSearch, setFriendSearch] = useState("");
  const discoverUsers = useDiscoverUsers();
  const { friends: currentUserFriends, loading: friendsLoading } =
    useCurrentUserFriends();
  const { uid } = useContext(UserContext);

  // Get user chats for mobile view
  const chats = useUserChats(chatId ?? undefined);
  const friendProfiles = useChatFriendProfiles(chats, uid || "");

  // NEW: Get friend profile for header
  const friendProfile = useFriendProfile(chatId);

  return (
    <div className="w-screen h-screen flex items-center justify-center bg-gradient-to-br from-violet-200 via-violet-100 to-violet-300">
      <div className="max-w-[95vw] sm:max-w-[90vw] w-full max-h-[98vh] h-full bg-white rounded-3xl border-4 border-violet-500 shadow-2xl flex overflow-hidden mx-auto my-2">
        <VerticalNavBar
          onSettingsClick={() => setShowSettings(true)}
          onNotificationsClick={() => setActiveLayout("notifications")}
          onAddFriendClick={() => {
            setFriendSearch(""); // clear search so users show up right away
            setActiveLayout("addFriend");
          }}
          onChatClick={() => setActiveLayout("chat")}
        />
        {/* Sidebar only visible on lg screens and up */}
        <div className="hidden lg:flex">
          <Sidebar
            onNewChatClick={() => setShowNewChat(true)}
            onSelectChat={(selectedChatId) => {
              setChatId(selectedChatId);
              setActiveLayout("chat"); // Always switch to chat layout when selecting a chat
            }}
            currentChatId={chatId}
          />
        </div>
        <main className="flex flex-col flex-1 h-full overflow-hidden">
          {activeLayout === "chat" && (
            <>
              <ActiveFriendsBar
                onSelectChat={(selectedChatId) => {
                  setChatId(selectedChatId);
                  setActiveLayout("chat");
                }}
              />
              {/* Show ChatHeader ONLY when chatId & friendProfile are available */}
              {chatId && friendProfile && (
                <ChatHeader
                  friendId={friendProfile.id}
                  friendName={friendProfile.displayName}
                  onInfoClick={() => setShowDetails((v) => !v)}
                  infoActive={showDetails}
                  onBackClick={() => setChatId(null)}
                />
              )}
              <div
                className="flex-1 flex flex-col overflow-hidden"
                style={{ minHeight: 0 }}
              >
                {chatId ? (
                  <>
                    <div className="flex h-full w-full overflow-hidden">
                      {/* Mobile View: Either shows Details Panel OR Chat Messages */}
                      <div className="block lg:hidden h-full w-full overflow-hidden">
                        {showDetails && friendProfile ? (
                          <ChatDetailsPanel
                            friendProfile={friendProfile}
                            chatId={chatId}
                            onBackClick={() => setShowDetails(false)}
                          />
                        ) : (
                          <ChatMessages chatId={chatId} />
                        )}
                      </div>

                      {/* Desktop View: Always show messages, optionally show details panel */}
                      <div className="hidden lg:flex h-full w-full">
                        <div className="flex-1 h-full">
                          <ChatMessages chatId={chatId} />
                        </div>
                        {showDetails && friendProfile && (
                          <div className="w-80 h-full">
                            <ChatDetailsPanel
                              friendProfile={friendProfile}
                              chatId={chatId}
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="lg:text-center lg:text-violet-400 lg:my-10 flex flex-col h-full bg-white">
                    <div className="hidden lg:block">
                      Select a friend to start chatting
                    </div>
                    {/* Mobile chat list - only show on smaller screens when no chat is selected */}
                    <div className="lg:hidden flex flex-col h-full bg-violet-800 text-white">
                      <div className="px-4 pt-4">
                        <button
                          className="w-full bg-fuchsia-500 hover:bg-fuchsia-600 rounded-full p-2 mb-4 transition flex items-center justify-center transform hover:scale-105 hover:shadow-xl duration-200"
                          title="Create New"
                          onClick={() => setShowNewChat(true)}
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
                            let avatarUrl = "";
                            if (
                              chat.type === "direct" &&
                              Array.isArray(chat.members) &&
                              chat.members.length === 2 &&
                              uid
                            ) {
                              const profile = friendProfiles[chat.id];
                              const friendUid = chat.members.find(
                                (id) => id !== uid
                              );
                              displayName =
                                profile?.displayName || friendUid || "Chat";
                              displayLetter =
                                displayName[0]?.toUpperCase() || "?";
                              avatarUrl = profile?.photoURL || "";
                            }
                            return (
                              <li
                                key={chat.id}
                                className={`flex items-center bg-white rounded-2xl shadow p-3 cursor-pointer transition relative ${
                                  chatId === chat.id
                                    ? "border-l-4 border-fuchsia-500"
                                    : ""
                                }`}
                                onClick={() => setChatId(chat.id)}
                              >
                                {avatarUrl ? (
                                  <img
                                    src={avatarUrl}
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
                    </div>
                  </div>
                )}
              </div>
              {chatId && (
                <div className="w-full overflow-hidden">
                  <ChatInput chatId={chatId} />
                </div>
              )}
            </>
          )}

          {activeLayout === "notifications" && (
            <div className="flex flex-col items-center justify-center h-full w-full p-8">
              <h2 className="text-2xl font-bold mb-6 text-violet-700">
                Notifications
              </h2>
              <ul className="space-y-4 w-full max-w-md">
                {incomingRequests.length === 0 ? (
                  <li className="text-center text-violet-400">
                    No friend requests
                  </li>
                ) : (
                  incomingRequests.map((user) => (
                    <li
                      key={user.id}
                      className="
    bg-violet-100 text-violet-800 rounded-xl p-3 sm:p-4 shadow 
    flex flex-col sm:flex-row items-start sm:items-center 
    w-full max-w-xs sm:max-w-md mx-auto 
    gap-3 sm:gap-0
  "
                    >
                      <div className="flex items-center w-full flex-1 gap-2">
                        {user.photoURL ? (
                          <img
                            src={user.photoURL}
                            alt={user.displayName}
                            className="w-8 h-8 rounded-full object-cover border-2 border-violet-300"
                          />
                        ) : (
                          <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-violet-400 text-white font-bold text-base">
                            {user.displayName[0]}
                          </span>
                        )}
                        <div className="flex flex-col min-w-0">
                          <span className="font-semibold break-words">
                            {user.displayName}
                          </span>
                          <span className="text-xs text-gray-500 break-all">
                            {user.email}
                          </span>
                          <span className="text-xs text-fuchsia-500 break-words">
                            sent you a friend request!
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-2 mt-2 sm:mt-0 w-full sm:w-auto">
                        <button
                          className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded-full font-bold text-xs w-full sm:w-auto"
                          onClick={() => {
                            if (!uid) return;
                            acceptFriendRequest(uid, user.id);
                          }}
                        >
                          Accept
                        </button>
                        <button
                          className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-3 py-1 rounded-full font-bold text-xs w-full sm:w-auto"
                          onClick={() => {
                            if (!uid) return;
                            rejectFriendRequest(uid, user.id);
                          }}
                        >
                          Reject
                        </button>
                      </div>
                    </li>
                  ))
                )}
              </ul>
            </div>
          )}

          {activeLayout === "addFriend" && (
            <div className="flex flex-col h-full w-full p-2 sm:p-4 md:p-8 bg-gradient-to-br from-fuchsia-100 via-violet-100 to-white overflow-hidden">
              {/* Header */}
              <h2 className="text-2xl sm:text-3xl font-extrabold mb-3 text-fuchsia-600 tracking-tight text-center">
                Add Friend
              </h2>

              {/* Search Bar */}
              <div className="w-full max-w-md mx-auto mb-4 sm:mb-6 px-2">
                <input
                  type="text"
                  className="w-full rounded-full px-4 py-2 sm:px-5 sm:py-3 bg-white border-2 border-fuchsia-300 placeholder-fuchsia-400 text-fuchsia-700 font-semibold shadow focus:outline-none focus:ring-2 focus:ring-fuchsia-400 transition"
                  placeholder="Search friends..."
                  value={friendSearch}
                  onChange={(e) => setFriendSearch(e.target.value)}
                />
              </div>

              {/* Main Content - Scrollable */}
              <div className="w-full max-w-md mx-auto flex-1 overflow-y-auto flex flex-col gap-4 sm:gap-6 px-2">
                {/* Your Friends Section - Always visible */}
                <div>
                  <h3 className="text-base sm:text-lg font-bold mb-2 sm:mb-3 text-violet-700">
                    Your Friends
                  </h3>
                  <ul className="space-y-3 sm:space-y-4">
                    {friendsLoading ? (
                      <li className="text-center text-violet-400 py-2">
                        Loading friends...
                      </li>
                    ) : currentUserFriends.length === 0 ? (
                      <li className="text-center text-violet-400 py-2">
                        You haven't added any friends yet
                      </li>
                    ) : (
                      currentUserFriends
                        .filter(
                          (user) =>
                            !friendSearch ||
                            user.displayName
                              .toLowerCase()
                              .includes(friendSearch.toLowerCase())
                        )
                        .map((user) => (
                          <li
                            key={user.id}
                            className="bg-violet-100 rounded-2xl shadow p-2 sm:p-4 flex items-center gap-2 sm:gap-4 border border-violet-200"
                          >
                            {user.photoURL ? (
                              <img
                                src={user.photoURL}
                                alt={user.displayName}
                                className="w-8 h-8 sm:w-10 sm:h-10 rounded-full object-cover border-2 border-green-300"
                              />
                            ) : (
                              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-green-400 flex items-center justify-center text-white font-bold text-base sm:text-lg shrink-0">
                                {user.displayName[0]}
                              </div>
                            )}
                            <div className="flex flex-col flex-1 min-w-0">
                              <span className="font-bold text-violet-700 text-sm sm:text-base truncate">
                                {user.displayName}
                              </span>
                              <span className="text-xs text-gray-400 truncate">
                                {user.email}
                              </span>
                            </div>
                            <div className="ml-1 sm:ml-2 px-2 sm:px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs font-bold whitespace-nowrap shrink-0">
                              Friend
                            </div>
                          </li>
                        ))
                    )}
                  </ul>
                </div>

                {/* Discover New Friends Section */}
                <div>
                  <h3 className="text-lg font-bold mb-3 text-violet-700">
                    Discover New Friends
                  </h3>
                  <ul className="space-y-4">
                    {discoverUsers.length === 0 ? (
                      <li className="text-center text-violet-400 py-2">
                        No new users to add as friends
                      </li>
                    ) : (
                      discoverUsers
                        .filter(
                          (user) =>
                            !friendSearch ||
                            user.displayName
                              .toLowerCase()
                              .includes(friendSearch.toLowerCase())
                        )
                        .map((user) => (
                          <li
                            key={user.id}
                            className="bg-violet-100 rounded-2xl shadow p-4 flex items-center gap-4 border border-violet-200"
                          >
                            {user.photoURL ? (
                              <img
                                src={user.photoURL}
                                alt={user.displayName}
                                className="w-10 h-10 rounded-full object-cover border-2 border-violet-200"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-full bg-violet-400 flex items-center justify-center text-white font-bold text-lg">
                                {user.displayName[0]}
                              </div>
                            )}
                            <div className="flex flex-col flex-1">
                              <span className="font-bold text-violet-700">
                                {user.displayName}
                              </span>
                              <span className="text-xs text-gray-400">
                                {user.email}
                              </span>
                            </div>
                            {uid &&
                            (user.incomingRequests || []).includes(uid) ? (
                              <span className="ml-2 px-3 py-1 rounded-full bg-gray-200 text-gray-500 text-xs font-bold">
                                Pending
                              </span>
                            ) : (
                              <button
                                className="ml-2 px-3 py-1 rounded-full bg-fuchsia-500 text-white text-xs font-bold hover:bg-fuchsia-600 transition"
                                onClick={async () => {
                                  if (!uid) return;
                                  await sendFriendRequest(uid, user.id);
                                }}
                              >
                                Add
                              </button>
                            )}
                          </li>
                        ))
                    )}
                  </ul>
                </div>

                {/* Only show search results when searching */}
                {friendSearch &&
                  !currentUserFriends.some((user) =>
                    user.displayName
                      .toLowerCase()
                      .includes(friendSearch.toLowerCase())
                  ) &&
                  !discoverUsers.some((user) =>
                    user.displayName
                      .toLowerCase()
                      .includes(friendSearch.toLowerCase())
                  ) && (
                    <div>
                      <h3 className="text-lg font-bold mb-3 text-violet-700">
                        Search Results
                      </h3>
                      <ul className="space-y-4">
                        <li className="text-center text-violet-400 py-2">
                          No users found matching "{friendSearch}"
                        </li>
                      </ul>
                    </div>
                  )}
              </div>
            </div>
          )}
        </main>
      </div>
      {/* MODALS */}
      {showSettings && <SettingsModal onClose={() => setShowSettings(false)} />}
      {showNewChat && (
        <NewChatModal
          onClose={() => setShowNewChat(false)}
          onSelectChat={(chatId) => {
            setChatId(chatId);
            setActiveLayout("chat");
            setShowNewChat(false);
          }}
        />
      )}
    </div>
  );
}
