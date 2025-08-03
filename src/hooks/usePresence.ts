import { useEffect } from "react";
import { ref as rtdbRef, onDisconnect, set, onValue } from "firebase/database";
import { doc, setDoc } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { rtdb, db } from "../../firebase";

export function usePresence() {
  useEffect(() => {
    const auth = getAuth();
    const user = auth.currentUser;
    if (!user) return;

    const uid = user.uid;
    const userStatusDatabaseRef = rtdbRef(rtdb, `/status/${uid}`);
    const userStatusFirestoreRef = doc(db, "users", uid);

    const isOfflineForDatabase = {
      state: "offline",
      last_changed: Date.now(),
    };
    const isOnlineForDatabase = {
      state: "online",
      last_changed: Date.now(),
    };

    const connectedRef = rtdbRef(rtdb, ".info/connected");
    onValue(connectedRef, (snap) => {
      if (snap.val() === false) {
        setDoc(userStatusFirestoreRef, { status: "offline" }, { merge: true });
        return;
      }

      onDisconnect(userStatusDatabaseRef)
        .set(isOfflineForDatabase)
        .then(() => {
          set(userStatusDatabaseRef, isOnlineForDatabase);
          setDoc(userStatusFirestoreRef, { status: "online" }, { merge: true });
        });
    });

    // No need to return unsub here, presence is handled on disconnect.
  }, []);
}
