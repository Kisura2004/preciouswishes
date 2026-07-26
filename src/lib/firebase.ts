import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore, doc, getDoc, setDoc, updateDoc, collection, getDocs, deleteDoc, onSnapshot } from 'firebase/firestore';

const firebaseConfig = {
  projectId: "ai-studio-applet-webapp-25985",
  appId: "1:554030529664:web:f06fab09a577d36a437a65",
  apiKey: "AIzaSyDtW6UuyykoB-LyGmkqd4rPITg5f6JcvVw",
  authDomain: "ai-studio-applet-webapp-25985.firebaseapp.com",
  storageBucket: "ai-studio-applet-webapp-25985.firebasestorage.app",
  messagingSenderId: "554030529664"
};

const databaseId = "ai-studio-preciouswishes-0e845a06-c331-4128-a02a-91829b9f9a5c";

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const db = getFirestore(app, databaseId);

export { doc, getDoc, setDoc, updateDoc, collection, getDocs, deleteDoc, onSnapshot };
