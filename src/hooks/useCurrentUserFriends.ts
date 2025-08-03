import { useState, useEffect, useContext } from "react";
import { UserContext } from "../context/UserContext";
import { useFriends } from "./useFriends";

/**
 * Hook to get the current user's friends
 * @returns An array of user profiles representing the user's friends
 */
export function useCurrentUserFriends() {
  const { profile } = useContext(UserContext);
  const [friendIds, setFriendIds] = useState<string[]>([]);
  const { friends, loading, error } = useFriends(friendIds);

  useEffect(() => {
    if (!profile) {
      setFriendIds([]);
      return;
    }

    // Extract friend IDs from the user profile
    setFriendIds(profile.friends || []);
  }, [profile]);

  return { friends, loading, error };
}
