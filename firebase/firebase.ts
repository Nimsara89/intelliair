
import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';

const firebaseConfig = {
  apiKey: "AIzaSyAqK91ZgjfdqT8rbmSmbitN8_Gv1nSLMKI",
  authDomain: "intelliair-146a1.firebaseapp.com",
  databaseURL: "https://intelliair-146a1-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "intelliair-146a1",
  storageBucket: "intelliair-146a1.firebasestorage.app",
  messagingSenderId: "647842792365",
  appId: "1:647842792365:web:bf8d9e777c1d64db931724"
};

const app = initializeApp(firebaseConfig);
export const database = getDatabase(app);
