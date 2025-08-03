import { useBatchUserStatus } from "../hooks/useBatchUserStatus";

interface ChatHeaderProps {
  friendId: string; // <-- Must be provided from parent!
  friendName: string;
  onInfoClick?: () => void;
  infoActive?: boolean;
  onBackClick?: () => void; // New prop for back button
}

export default function ChatHeader({
  friendId,
  friendName,
  onInfoClick,
  infoActive,
  onBackClick,
}: ChatHeaderProps) {
  // Use batch hook, but pass just one ID
  const statuses = useBatchUserStatus([friendId]);
  const online = statuses[friendId] === "online";

  if (!friendName) return null;

  return (
    <header className="h-16 px-6 flex items-center border-b border-violet-200 bg-violet-100/80 backdrop-blur-md shadow-sm">
      {/* Show back button only when onBackClick is provided */}
      {onBackClick && (
        <button
          onClick={onBackClick}
          className="lg:hidden mr-3 p-2 rounded-full hover:bg-violet-200 text-violet-700 transition"
          aria-label="Back to chats"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M19 12H5" />
            <path d="M12 19l-7-7 7-7" />
          </svg>
        </button>
      )}
      <div className="flex items-center gap-3 flex-1">
        <div
          className={`w-3 h-3 rounded-full ${
            online ? "bg-green-400" : "bg-gray-400"
          }`}
        ></div>
        <span className="font-semibold text-lg text-violet-800">
          {friendName}
        </span>
        <span className="text-xs text-gray-500 ml-2">
          {online ? "Online" : "Offline"}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <button
          className={`p-2 rounded-full transition text-violet-500 ${
            infoActive ? "bg-violet-100" : ""
          } hover:bg-violet-200`}
          title="Show Info Panel"
          onClick={onInfoClick}
          aria-label={infoActive ? "Close Info Panel" : "Open Info Panel"}
        >
          <svg
            width="22"
            height="22"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            viewBox="0 0 24 24"
          >
            {/* Show different icon on small screens to better indicate it shows a panel */}
            <g className="lg:hidden">
              {infoActive ? (
                <>
                  {/* X icon when panel is open */}
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </>
              ) : (
                <>
                  {/* Info icon when panel is closed */}
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="16" x2="12" y2="12" />
                  <line x1="12" y1="8" x2="12" y2="8" />
                </>
              )}
            </g>
            {/* Always show info icon on large screens */}
            <g className="hidden lg:block">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12" y2="8" />
            </g>
          </svg>
        </button>
      </div>
    </header>
  );
}
