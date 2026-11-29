import { Alert } from 'react-native';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { takePhoto, chooseFromGallery } from './pickImage';

async function savePhoto(fromCamera) {
  try {
    const photo = fromCamera ? await takePhoto() : await chooseFromGallery();
    if (photo) {
      await setDoc(doc(db, 'users', auth.currentUser.uid), { photo: photo }, { merge: true });
    }
  } catch (error) {
    Alert.alert('Photo error', 'Could not save the photo. Please try again.');
  }
}

// ask the user where the new profile photo should come from
export function changeProfilePhoto(hasPhoto) {
  const options = [
    { text: 'Take photo', onPress: () => savePhoto(true) },
    { text: 'Choose from gallery', onPress: () => savePhoto(false) },
  ];

  if (hasPhoto) {
    options.push({
      text: 'Remove photo',
      style: 'destructive',
      onPress: () => setDoc(doc(db, 'users', auth.currentUser.uid), { photo: null }, { merge: true }),
    });
  }
  options.push({ text: 'Cancel', style: 'cancel' });

  Alert.alert('Profile photo', 'Choose a new photo', options);
}
