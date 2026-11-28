import { Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

// make the photo smaller so it fits in a Firestore document
async function shrinkPhoto(uri) {
  const image = await ImageManipulator.manipulate(uri).resize({ width: 800 }).renderAsync();
  const result = await image.saveAsync({ compress: 0.5, format: SaveFormat.JPEG, base64: true });
  return 'data:image/jpeg;base64,' + result.base64;
}

// open the camera and return the photo, or null if cancelled
export async function takePhoto() {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) {
    Alert.alert('Camera access needed', 'Please allow camera access in your phone settings.');
    return null;
  }

  const result = await ImagePicker.launchCameraAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [4, 3],
    quality: 1,
  });

  if (result.canceled) {
    return null;
  }
  return shrinkPhoto(result.assets[0].uri);
}

// open the photo gallery and return the chosen photo, or null if cancelled
export async function chooseFromGallery() {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [4, 3],
    quality: 1,
  });

  if (result.canceled) {
    return null;
  }
  return shrinkPhoto(result.assets[0].uri);
}
