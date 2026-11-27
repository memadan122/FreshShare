import { initializeApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: 'AIzaSyAA8HqVSmZWoUgdo2Jjw88VtaS_-UE_5Zo',
  authDomain: 'freshshare-madan.firebaseapp.com',
  projectId: 'freshshare-madan',
  storageBucket: 'freshshare-madan.firebasestorage.app',
  messagingSenderId: '660789828650',
  appId: '1:660789828650:web:d7c287afb1ff5f40773753',
};

const app = initializeApp(firebaseConfig);

// keep the user logged in after closing the app
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

export const db = getFirestore(app);
