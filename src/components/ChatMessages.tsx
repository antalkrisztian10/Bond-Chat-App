import { useContext, useMemo } from "react";
import { useChat } from "../hooks/useChat";
import { UserContext } from "../context/UserContext";
import { useBatchUserProfiles } from "../hooks/useBatchUserProfiles";
import {
  isImageFile,
  getFileIcon,
  formatFileSize,
} from "../utils/storageUtils";

interface ChatMessagesProps {
  chatId: string;
}

export default function ChatMessages({ chatId }: ChatMessagesProps) {
  const { uid } = useContext(UserContext);
  const { messages } = useChat(chatId);

  // Get all unique senderIds (including yourself)
  const senderIds = useMemo(
    () => Array.from(new Set(messages.map((m) => m.senderId))),
    [messages]
  );
  // Fetch all sender profiles in one batch
  const senderProfiles = useBatchUserProfiles(senderIds);

  return (
    <div className="flex-1 overflow-y-auto px-1 sm:px-4 md:px-6 py-4 bg-violet-50 w-full h-full lg:flex-grow">
      <div className="flex flex-col gap-2 md:gap-4 w-full">
        {messages.map((msg) => {
          const isOwnMessage = msg.senderId === uid;
          const displayName = isOwnMessage
            ? "You"
            : senderProfiles[msg.senderId]?.displayName || msg.senderId;

          // Get avatar URL for both you and others
          let avatarUrl = "";
          if (isOwnMessage) {
            avatarUrl = senderProfiles[uid!]?.photoURL || "";
          } else {
            avatarUrl = senderProfiles[msg.senderId]?.photoURL || "";
          }

          return (
            <div
              key={msg.id}
              className={`flex items-start w-full ${
                isOwnMessage ? "flex-row-reverse" : "flex-row"
              } gap-1 sm:gap-3`}
            >
              {/* Avatar */}
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={displayName}
                  className="w-5 h-5 sm:w-8 sm:h-8 lg:w-10 lg:h-10 rounded-full object-cover shrink-0 border-2 border-violet-200"
                />
              ) : (
                <div
                  className={`flex w-5 h-5 sm:w-8 sm:h-8 lg:w-10 lg:h-10 rounded-full ${
                    isOwnMessage ? "bg-violet-400" : "bg-violet-300"
                  } items-center justify-center text-white font-bold shrink-0 text-xs sm:text-base`}
                >
                  {displayName[0]?.toUpperCase() || "?"}
                </div>
              )}

              {/* Mobile: Bubble style */}
              <div
                className={`sm:hidden flex flex-col ${
                  isOwnMessage ? "items-end" : "items-start"
                }`}
                style={{ maxWidth: "90vw" }}
              >
                <div
                  className={`flex items-center w-full ${
                    isOwnMessage ? "justify-end" : "justify-start"
                  } mb-0.5`}
                >
                  <span className="text-xs font-semibold text-violet-800">
                    {displayName}
                  </span>
                </div>
                <div
                  className={`px-2 py-1.5 rounded-2xl ${
                    isOwnMessage
                      ? "bg-violet-500 text-white rounded-tr-none"
                      : "bg-white text-gray-700 shadow-sm rounded-tl-none"
                  } break-words text-sm min-w-[28px] inline-block`}
                  style={{ maxWidth: "90vw", wordBreak: "break-word" }}
                >
                  {/* Text Content */}
                  <div className="break-words">{msg.text}</div>

                  {/* File Attachment */}
                  {msg.file && (
                    <div className="mt-2">
                      {isImageFile(msg.file.fileType) ? (
                        // Image attachment
                        <div className="mt-1" style={{ maxWidth: "70vw" }}>
                          <a
                            href={msg.file.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block"
                            style={{ maxWidth: "100%" }}
                          >
                            <img
                              src={msg.file.url}
                              alt={msg.file.fileName}
                              className="rounded-lg w-full object-contain max-h-[180px]"
                              style={{ maxWidth: "100%", height: "auto" }}
                            />
                          </a>
                          <div className="text-xs mt-1 opacity-80 break-all">
                            {msg.file.fileName} •{" "}
                            {formatFileSize(msg.file.fileSize)}
                          </div>
                        </div>
                      ) : (
                        // Document attachment
                        <a
                          href={msg.file.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 bg-black/10 p-2 rounded-lg hover:bg-black/20 transition"
                        >
                          <div className="text-lg">
                            {getFileIcon(msg.file.fileType)}
                          </div>
                          <div className="flex-1 min-w-0 break-all">
                            <div className="truncate">{msg.file.fileName}</div>
                            <div className="text-xs opacity-80">
                              {formatFileSize(msg.file.fileSize)}
                            </div>
                          </div>
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Desktop: Original style but with max width */}
              <div className="hidden sm:block" style={{ maxWidth: "75%" }}>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-violet-800">
                    {displayName}
                  </span>
                </div>
                <div
                  className={`mt-1 px-3 py-2 rounded-xl ${
                    isOwnMessage
                      ? "bg-violet-500 text-white"
                      : "bg-white text-gray-700 shadow-sm"
                  } max-w-full break-words`}
                  style={{ maxWidth: "36rem", wordBreak: "break-word" }}
                >
                  {/* Text Content */}
                  <div className="break-words">{msg.text}</div>

                  {/* File Attachment */}
                  {msg.file && (
                    <div className="mt-2">
                      {isImageFile(msg.file.fileType) ? (
                        // Image attachment
                        <div className="mt-1 max-w-[300px]">
                          <a
                            href={msg.file.url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <img
                              src={msg.file.url}
                              alt={msg.file.fileName}
                              className="rounded-lg w-full object-contain max-h-[200px]"
                              style={{ maxWidth: "100%", height: "auto" }}
                            />
                          </a>
                          <div className="text-xs mt-1 opacity-80 break-all">
                            {msg.file.fileName} •{" "}
                            {formatFileSize(msg.file.fileSize)}
                          </div>
                        </div>
                      ) : (
                        // Document attachment
                        <a
                          href={msg.file.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 bg-black/10 p-2 rounded-lg hover:bg-black/20 transition"
                        >
                          <div className="text-lg">
                            {getFileIcon(msg.file.fileType)}
                          </div>
                          <div className="flex-1 min-w-0 text-black break-all">
                            <div className="truncate">{msg.file.fileName}</div>
                            <div className="text-xs opacity-80">
                              {formatFileSize(msg.file.fileSize)}
                            </div>
                          </div>
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
