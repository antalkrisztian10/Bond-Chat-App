// src/components/ChatInput.tsx
import React, { useState, useContext, useRef } from "react";
import { UserContext } from "../context/UserContext";
import { useChat } from "../hooks/useChat";
import EmojiPicker from "emoji-picker-react";
import { uploadFile } from "../utils/storageUtils";

type Props = {
  chatId: string;
};

export default function ChatInput({ chatId }: Props) {
  const [message, setMessage] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const emojiBtnRef = useRef<HTMLButtonElement>(null);
  const { uid } = useContext(UserContext);
  const { sendMessage } = useChat(chatId);

  // Handle sending messages or file + message
  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uid || (!message.trim() && !selectedFile)) return;

    try {
      setShowEmojiPicker(false);

      if (selectedFile) {
        setIsUploading(true);
        try {
          const fileData = await uploadFile(
            selectedFile,
            `chats/${chatId}/files`,
            (progress) => setUploadProgress(progress)
          );

          await sendMessage(
            uid,
            message.trim() || `Sent a file: ${selectedFile.name}`,
            {
              url: fileData.url,
              fileName: fileData.fileName,
              fileType: fileData.fileType,
              fileSize: fileData.fileSize,
            }
          );

          setSelectedFile(null);
          setUploadProgress(0);
        } catch (error) {
          console.error("File upload failed:", error);
          if (message.trim()) {
            await sendMessage(uid, message.trim());
          }
        } finally {
          setIsUploading(false);
        }
      } else {
        await sendMessage(uid, message.trim());
      }

      setMessage("");
    } catch (err) {
      console.error("Send failed:", err);
    }
  };

  // Open file dialog
  const openFileDialog = () => {
    if (fileInputRef.current) fileInputRef.current.click();
  };

  // Toggle emoji picker
  const toggleEmojiPicker = () => {
    setShowEmojiPicker((v) => !v);
  };

  // Emoji Picker handler
  interface EmojiClickData {
    emoji: string;
    [key: string]: unknown;
  }
  const onEmojiClick = (emojiData: EmojiClickData) => {
    setMessage((prevMessage) => prevMessage + emojiData.emoji);
  };

  return (
    <>
      <form
        onSubmit={handleSend}
        className="px-2 sm:px-4 md:px-6 py-3 md:py-4 bg-violet-50/90 backdrop-blur-sm relative w-full"
        autoComplete="off"
      >
        {/* Hidden file input, always present */}
        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) setSelectedFile(file);
          }}
        />

        {/* File Preview Area - Shows when a file is selected */}
        {selectedFile && (
          <div className="mb-2 px-3 py-2 bg-white rounded-lg shadow-md flex items-center gap-2">
            <div className="p-2 bg-violet-100 rounded-full text-violet-600">
              {selectedFile.type.startsWith("image/") ? (
                <svg
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  viewBox="0 0 24 24"
                >
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <polyline points="21 15 16 10 5 21" />
                </svg>
              ) : (
                <svg
                  width="18"
                  height="18"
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
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-violet-800 truncate">
                {selectedFile.name}
              </p>
              <p className="text-xs text-gray-500">
                {(selectedFile.size / 1024).toFixed(1)} KB
              </p>
            </div>
            <button
              type="button"
              className="text-gray-400 hover:text-gray-600"
              onClick={() => setSelectedFile(null)}
            >
              <svg
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                viewBox="0 0 24 24"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        )}

        {/* Upload Progress Indicator */}
        {isUploading && (
          <div className="mb-2">
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-violet-500 h-2 rounded-full transition-all"
                style={{ width: `${uploadProgress}%` }}
              ></div>
            </div>
            <p className="text-xs text-center text-violet-700 mt-1">
              Uploading... {uploadProgress}%
            </p>
          </div>
        )}

        {/* Input Area */}
        <div className="flex items-center bg-white rounded-full shadow-lg px-2 sm:px-4 py-2 gap-1 sm:gap-3 w-full">
          {/* File upload button */}
          <button
            type="button"
            className="text-violet-400 hover:text-violet-600 flex-shrink-0"
            onClick={openFileDialog}
            disabled={isUploading}
            aria-label="Attach file"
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
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="16" />
              <line x1="8" y1="12" x2="16" y2="12" />
            </svg>
          </button>

          {/* Message input */}
          <input
            type="text"
            className="flex-1 bg-transparent outline-none px-2 text-violet-800 placeholder-gray-400 text-sm sm:text-base min-w-0"
            placeholder={
              selectedFile ? "Add a caption..." : "Type a message here..."
            }
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            disabled={isUploading}
          />

          {/* Emoji picker button */}
          <button
            type="button"
            className="text-violet-400 hover:text-violet-600 flex-shrink-0"
            onClick={toggleEmojiPicker}
            disabled={isUploading}
            ref={emojiBtnRef}
            aria-label="Emoji picker"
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
              <circle cx="12" cy="12" r="10" />
              <path d="M8 14s1.5 2 4 2 4-2 4-2" />
              <line x1="9" y1="9" x2="9.01" y2="9" />
              <line x1="15" y1="9" x2="15.01" y2="9" />
            </svg>
          </button>

          {/* Send button */}
          <button
            type="submit"
            className={`text-violet-500 hover:text-violet-700 ml-1 bg-violet-100 p-1.5 sm:p-2 rounded-full flex-shrink-0 ${
              isUploading ? "opacity-50 cursor-not-allowed" : ""
            }`}
            disabled={isUploading}
            aria-label="Send message"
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
              <path d="M22 2L11 13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          </button>
        </div>
      </form>
      {/* Emoji Picker - renders as a fixed overlay, not clipped by any parent */}
      {showEmojiPicker && (
        <div
          className={`
      fixed z-[1000] 
      left-1/2 bottom-24 sm:bottom-24
      -translate-x-1/2 sm:translate-x-0
      rounded-xl bg-white shadow-xl border
      w-[95vw] max-w-xs sm:max-w-sm
      sm:left-auto sm:right-8 sm:bottom-24
      flex flex-col
    `}
          style={{
            minWidth: 240,
            maxHeight: "65vh",
            overflow: "hidden",
          }}
        >
          {/* Close Button */}
          <button
            className="self-end px-3 py-1 text-violet-400 hover:text-fuchsia-500 text-xl"
            onClick={() => setShowEmojiPicker(false)}
            aria-label="Close emoji picker"
            type="button"
          >
            &times;
          </button>
          {/* Emoji Picker */}
          <div style={{ width: "100%", maxWidth: 400 }}>
            <EmojiPicker
              onEmojiClick={onEmojiClick}
              width="100%"
              style={{
                width: "100%",
                maxWidth: 400,
                maxHeight: "55vh",
                overflowY: "auto",
              }}
            />
          </div>
        </div>
      )}
    </>
  );
}
