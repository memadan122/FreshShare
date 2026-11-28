import { arrayRemove, arrayUnion, doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';

// add or remove a deal from the user's saved favorites
export function toggleFavorite(dealId, isFavorite) {
  const userRef = doc(db, 'users', auth.currentUser.uid);
  return setDoc(
    userRef,
    { favorites: isFavorite ? arrayRemove(dealId) : arrayUnion(dealId) },
    { merge: true }
  );
}
