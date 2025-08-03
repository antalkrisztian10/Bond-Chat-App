interface VerticalNavBarProps {
  onSettingsClick: () => void;
  onNotificationsClick: () => void;
  onAddFriendClick: () => void;
  onChatClick: () => void;
}

export default function VerticalNavBar({
  onSettingsClick,
  onNotificationsClick,
  onAddFriendClick,
  onChatClick,
}: VerticalNavBarProps) {
  return (
    <nav className="flex flex-col items-center justify-between h-full w-14 sm:w-16 md:w-20 bg-violet-700 rounded-l-3xl py-4 sm:py-6">
      {/* Top: Logo/avatar */}
      <div className="flex flex-col items-center gap-4 sm:gap-6">
        <div className="w-9 h-9 sm:w-10 sm:h-10 md:w-12 md:h-12 rounded-full bg-white flex items-center justify-center text-violet-700 text-xl sm:text-2xl font-bold shadow">
          <svg
            width="22"
            height="22"
            className="sm:w-6 sm:h-6 md:w-7 md:h-7"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="2"
            />
            <circle cx="12" cy="12" r="5" fill="currentColor" />
          </svg>
        </div>
        <div className="flex flex-col gap-3 sm:gap-4 mt-4 sm:mt-8">
          {/* Chat */}
          <button
            className="p-2 rounded-full hover:bg-violet-600 text-white transition"
            title="Chat"
            onClick={onChatClick}
          >
            <svg
              width="18"
              height="18"
              className="sm:w-5 sm:h-5 md:w-6 md:h-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              viewBox="0 0 24 24"
            >
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
          </button>
          {/* Bell */}
          <button
            className="p-2 rounded-full hover:bg-violet-600 text-white transition"
            title="Notifications"
            onClick={onNotificationsClick}
          >
            <svg
              width="18"
              height="18"
              className="sm:w-5 sm:h-5 md:w-6 md:h-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              viewBox="0 0 24 24"
            >
              <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
          </button>
          {/* Add Friend */}
          <button
            className="p-2 rounded-full hover:bg-violet-600 text-white transition"
            title="Add Friend"
            onClick={onAddFriendClick}
          >
            <svg
              width="18"
              height="18"
              className="sm:w-5 sm:h-5 md:w-6 md:h-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              viewBox="0 0 24 24"
            >
              <path d="M16 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M7 21v-2a4 4 0 0 1 3-3.87" />
              <circle cx="9" cy="7" r="4" />
              <line x1="19" y1="8" x2="19" y2="14" />
              <line x1="22" y1="11" x2="16" y2="11" />
            </svg>
          </button>
        </div>
      </div>
      {/* Bottom: Settings */}
      <div className="flex flex-col items-center">
        <button
          className="p-2 rounded-full hover:bg-violet-600 text-white transition"
          title="Settings"
          onClick={onSettingsClick}
        >
          <svg
            width="18"
            height="18"
            className="sm:w-5 sm:h-5 md:w-6 md:h-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            viewBox="0 0 24 24"
          >
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 8 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 5 15.4a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 8a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 8 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 8c.14.31.22.65.22 1v.09A1.65 1.65 0 0 0 21 12c0 .35-.08.69-.22 1z" />
          </svg>
        </button>
      </div>
    </nav>
  );
}
