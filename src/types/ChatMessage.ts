// src/types/ChatMessage.ts
export interface FileAttachment {
  url: string;
  fileName: string;
  fileType: string;
  fileSize: number;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  createdAt: unknown; // Or use Timestamp if you want!
  file?: FileAttachment; // Optional file attachment
}
