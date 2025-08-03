import { useBatchUserStatus } from "../hooks/useBatchUserStatus";
import { useChat } from "../hooks/useChat";
import type { UserProfile } from "../types/UserProfile";
import {
  isImageFile,
  getFileIcon,
  formatFileSize,
} from "../utils/storageUtils";

interface ChatDetailsPanelProps {
  friendProfile: UserProfile;
  chatId: string;
  onBackClick?: () => void;
}

export default function ChatDetailsPanel({
  friendProfile,
  chatId,
  onBackClick,
}: ChatDetailsPanelProps) {
  const statuses = useBatchUserStatus([friendProfile.id]);
  const online = statuses[friendProfile.id] === "online";

  // Fetch all messages for this chat
  const { messages } = useChat(chatId);

  // Separate media and docs
  const mediaFiles = messages.filter(
    (msg) => !!msg.file && isImageFile(msg.file!.fileType)
  );
  const docsFiles = messages.filter(
    (msg) => !!msg.file && !isImageFile(msg.file!.fileType)
  );

  return (
    <aside className="w-full bg-white h-full rounded-xl lg:rounded-3xl shadow-lg flex flex-col items-center py-4 sm:py-8 px-4 gap-4 sm:gap-6">
      {/* Mobile back button */}
      {onBackClick && (
        <div className="w-full flex sm:hidden items-center mb-2">
          <button
            onClick={onBackClick}
            className="flex items-center gap-2 text-violet-600 p-2 rounded-lg hover:bg-violet-100"
          >
            <svg
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              viewBox="0 0 24 24"
            >
              <path d="M19 12H5" />
              <path d="M12 19l-7-7 7-7" />
            </svg>
            <span>Back to chat</span>
          </button>
        </div>
      )}

      {/* User Avatar and Info */}
      <div className="flex flex-col items-center gap-2">
        {friendProfile.photoURL ? (
          <img
            src={friendProfile.photoURL}
            alt={friendProfile.displayName}
            className="w-20 h-20 rounded-full object-cover border-4 border-fuchsia-500 shadow"
          />
        ) : (
          <div className="w-20 h-20 rounded-full bg-violet-200 flex items-center justify-center text-4xl font-bold text-violet-700 shadow">
            {friendProfile.displayName[0]}
          </div>
        )}
        <div className="text-lg font-semibold text-gray-900">
          {friendProfile.displayName}
        </div>
        <div className="text-sm text-gray-400">
          {online ? "Online" : "Offline"}
        </div>
      </div>

      {/* Media Section */}
      <div className="w-full bg-pink-50 rounded-xl px-4 py-3">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-pink-400">
            <svg
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              viewBox="0 0 24 24"
            >
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
          </span>
          <span className="text-pink-600 font-medium flex-1">
            Media ({mediaFiles.length})
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {mediaFiles.length === 0 ? (
            <span className="text-xs text-pink-400">No images shared yet</span>
          ) : (
            mediaFiles.map((msg) => (
              <a
                key={msg.id}
                href={msg.file!.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block"
              >
                <img
                  src={msg.file!.url}
                  alt={msg.file!.fileName}
                  className="w-16 h-16 rounded-lg object-cover border border-pink-200"
                  title={msg.file!.fileName}
                />
              </a>
            ))
          )}
        </div>
      </div>

      {/* Files & Docs Section */}
      <div className="w-full bg-blue-50 rounded-xl px-4 py-3">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-blue-400">
            <svg
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              viewBox="0 0 24 24"
            >
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
          </span>
          <span className="text-blue-600 font-medium flex-1">
            Files & Docs ({docsFiles.length})
          </span>
        </div>
        <ul className="space-y-2 max-h-32 overflow-y-auto pr-2">
          {docsFiles.length === 0 ? (
            <li className="text-xs text-blue-400">No files shared yet</li>
          ) : (
            docsFiles.map((msg) => (
              <li key={msg.id}>
                <a
                  href={msg.file!.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-blue-100 hover:bg-blue-200 px-2 py-1 rounded-lg"
                  title={msg.file!.fileName}
                >
                  <span className="text-lg">
                    {getFileIcon(msg.file!.fileType)}
                  </span>
                  <span className="truncate flex-1">{msg.file!.fileName}</span>
                  <span className="text-xs text-gray-500">
                    {formatFileSize(msg.file!.fileSize)}
                  </span>
                </a>
              </li>
            ))
          )}
        </ul>
      </div>
    </aside>
  );
}
