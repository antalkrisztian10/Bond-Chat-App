import { useState, useRef } from "react";
import { getAuth, signOut, updatePassword, updateProfile } from "firebase/auth";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "../../firebase"; // <-- make sure you have this
import { useUserProfile } from "../hooks/useUserProfile";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "../../firebase"; // Adjust path if your db import is elsewhere

export default function SettingsModal({ onClose }: { onClose: () => void }) {
  const auth = getAuth();
  const user = auth.currentUser;
  const [profilePicUrl, setProfilePicUrl] = useState(user?.photoURL || "");
  const [uploading, setUploading] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const profile = useUserProfile(user?.uid ?? "");

  // Upload avatar to storage, update user photoURL
  const handleProfilePicUpload = async (file: File) => {
    if (!user) return;
    setUploading(true);
    try {
      const storageRef = ref(storage, `avatars/${user.uid}/${file.name}`);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);

      // Update Firebase Auth profile
      await updateProfile(user, { photoURL: url });

      // Update Firestore profile
      await updateDoc(doc(db, "users", user.uid), { photoURL: url });

      setProfilePicUrl(url);
      alert("Profile picture updated!");
    } catch (err: unknown) {
      if (err instanceof Error) {
        alert("Failed to upload photo: " + err.message);
      } else {
        alert("Failed to upload photo (unknown error)");
      }
    } finally {
      setUploading(false);
    }
  };

  // Password change
  const handlePasswordChange = async () => {
    if (!user || !newPassword) return;
    setChangingPassword(true);
    try {
      await updatePassword(user, newPassword);
      alert("Password changed! You will be logged out.");
      setNewPassword("");
      await signOut(auth);
      window.location.reload(); // or navigate to your login page
    } catch (err: unknown) {
      if (err instanceof Error) {
        alert("Error: " + err.message);
      } else {
        alert("Unknown error");
      }
    } finally {
      setChangingPassword(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="w-full max-w-[90vw] md:max-w-[400px] bg-violet-800 rounded-2xl shadow-2xl flex flex-col border-violet-700 relative">
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-violet-300 hover:text-white text-2xl"
        >
          &times;
        </button>
        <main className="w-full p-6 text-white flex flex-col gap-6">
          <h2 className="text-xl font-bold text-center mb-2">
            Account Settings
          </h2>
          {/* Avatar Upload */}
          <div className="flex flex-col items-center gap-2">
            <div className="relative">
              <img
                src={
                  profilePicUrl ||
                  `https://ui-avatars.com/api/?name=${user?.displayName || "U"}`
                }
                alt="Avatar"
                className="w-24 h-24 rounded-full object-cover border-4 border-fuchsia-500 shadow"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-0 right-0 bg-fuchsia-600 p-2 rounded-full hover:bg-fuchsia-700 border-2 border-white"
                title="Change avatar"
                disabled={uploading}
              >
                <svg
                  width="18"
                  height="18"
                  fill="none"
                  stroke="white"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <circle cx="12" cy="12" r="3" />
                  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 8 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 5 15.4a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 8a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 8 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 8c.14.31.22.65.22 1v.09A1.65 1.65 0 0 0 21 12c0 .35-.08.69-.22 1z" />
                </svg>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept="image/*"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (file) await handleProfilePicUpload(file);
                }}
                disabled={uploading}
              />
            </div>
            {uploading && (
              <span className="text-xs text-fuchsia-300 mt-1">
                Uploading...
              </span>
            )}
            <div className="text-lg font-semibold text-gray-100 mt-2">
              {profile?.displayName || user?.displayName || "Username"}
            </div>
          </div>

          {/* Email */}
          <div>
            <div className="text-sm text-violet-200 mb-1">Email</div>
            <div className="bg-violet-700/50 rounded-lg px-4 py-2">
              {user?.email}
            </div>
          </div>

          {/* Password Change */}
          <div>
            <div className="text-sm text-violet-200 mb-1">Change Password</div>
            <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center">
              <input
                type="password"
                className="bg-violet-700/50 rounded-lg px-3 py-2 flex-1 text-white outline-none"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New password"
                disabled={changingPassword}
              />
              <button
                className="bg-fuchsia-500 hover:bg-fuchsia-700 text-white px-4 py-2 rounded-lg font-bold w-full sm:w-auto"
                disabled={!newPassword || changingPassword}
                onClick={handlePasswordChange}
                type="button"
              >
                {changingPassword ? "..." : "Change"}
              </button>
            </div>
          </div>

          {/* Logout */}
          <button
            className="w-full mt-2 px-4 py-3 rounded-lg bg-fuchsia-600 hover:bg-fuchsia-700 text-white font-bold shadow transition"
            onClick={async () => {
              await signOut(auth);
              window.location.reload();
            }}
          >
            Log Out
          </button>
        </main>
      </div>
    </div>
  );
}
