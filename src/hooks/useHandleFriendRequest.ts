import { db } from "../../firebase";
import { doc, updateDoc, arrayRemove, arrayUnion } from "firebase/firestore";

export async function acceptFriendRequest(
  currentUid: string,
  friendUid: string
) {
  // Remove from requests and add as friends (both sides)
  await updateDoc(doc(db, "users", currentUid), {
    incomingRequests: arrayRemove(friendUid),
    friends: arrayUnion(friendUid),
  });
  await updateDoc(doc(db, "users", friendUid), {
    outgoingRequests: arrayRemove(currentUid),
    friends: arrayUnion(currentUid),
  });
}

export async function rejectFriendRequest(
  currentUid: string,
  friendUid: string
) {
  // Just remove from incoming/outgoing
  await updateDoc(doc(db, "users", currentUid), {
    incomingRequests: arrayRemove(friendUid),
  });
  await updateDoc(doc(db, "users", friendUid), {
    outgoingRequests: arrayRemove(currentUid),
  });
}
