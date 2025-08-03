import { db } from "../../firebase";
import { doc, updateDoc, arrayUnion } from "firebase/firestore";

export async function sendFriendRequest(currentUid: string, targetUid: string) {
  // Add currentUid to target's incomingRequests, and targetUid to current user's outgoingRequests
  await updateDoc(doc(db, "users", currentUid), {
    outgoingRequests: arrayUnion(targetUid),
  });
  await updateDoc(doc(db, "users", targetUid), {
    incomingRequests: arrayUnion(currentUid),
  });
}
