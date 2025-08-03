import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { storage } from "../../firebase";
import { v4 as uuidv4 } from "uuid";

export interface UploadResult {
  url: string;
  fileName: string;
  fileType: string;
  fileSize: number;
}

/**
 * Uploads a file to Firebase Storage
 * @param file The file to upload
 * @param path The path in storage (e.g., 'chat-files')
 * @param onProgress Optional callback for upload progress (0-100)
 * @returns Promise with the download URL and file metadata
 */
export async function uploadFile(
  file: File,
  path: string,
  onProgress?: (progress: number) => void
): Promise<UploadResult> {
  // Create a unique file name to prevent collisions
  const fileExtension = file.name.split(".").pop() || "";
  const fileName = `${uuidv4()}.${fileExtension}`;
  const fullPath = `${path}/${fileName}`;

  // Create storage reference
  const storageRef = ref(storage, fullPath);

  // Start upload
  const uploadTask = uploadBytesResumable(storageRef, file);

  // Listen for state changes, errors, and completion
  return new Promise((resolve, reject) => {
    uploadTask.on(
      "state_changed",
      (snapshot) => {
        // Get upload progress
        const progress = Math.round(
          (snapshot.bytesTransferred / snapshot.totalBytes) * 100
        );
        // Call progress callback if provided
        if (onProgress) {
          onProgress(progress);
        }
      },
      (error) => {
        // Handle errors
        reject(error);
      },
      async () => {
        // Upload completed successfully, get download URL
        const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
        resolve({
          url: downloadURL,
          fileName: file.name,
          fileType: file.type,
          fileSize: file.size,
        });
      }
    );
  });
}

/**
 * Determines if a file is an image based on its MIME type
 */
export function isImageFile(fileType: string): boolean {
  return fileType.startsWith("image/");
}

/**
 * Gets a file icon based on file type
 */
export function getFileIcon(fileType: string): string {
  if (fileType.includes("pdf")) {
    return "📄"; // PDF icon
  } else if (fileType.includes("word") || fileType.includes("document")) {
    return "📝"; // Document icon
  } else if (fileType.includes("excel") || fileType.includes("spreadsheet")) {
    return "📊"; // Spreadsheet icon
  } else if (fileType.includes("video")) {
    return "🎬"; // Video icon
  } else if (fileType.includes("audio")) {
    return "🎵"; // Audio icon
  } else {
    return "📎"; // Generic file icon
  }
}

/**
 * Format file size for display
 */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return bytes + " B";
  } else if (bytes < 1024 * 1024) {
    return (bytes / 1024).toFixed(1) + " KB";
  } else {
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  }
}
