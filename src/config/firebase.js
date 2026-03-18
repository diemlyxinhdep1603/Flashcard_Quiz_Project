import { initializeApp } from "firebase/app";
import { 
  initializeFirestore, 
  persistentLocalCache, 
  persistentMultipleTabManager 
} from "firebase/firestore"; // Import kiểu mới
import { getStorage } from "firebase/storage";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyB5uPAbZR2Ri_mfK3mKVdtPJZO44FvRP1g",
  authDomain: "language-learning-app-4bd5d.firebaseapp.com",
  projectId: "language-learning-app-4bd5d",
  storageBucket: "language-learning-app-4bd5d.firebasestorage.app",
  messagingSenderId: "672145638931",
  appId: "1:672145638931:web:fe48e9a8e61d83f2fbe1e6",
  measurementId: "G-Q072KW203J"
};

const app = initializeApp(firebaseConfig);

// 🔥 Cấu hình Offline Persistence chuẩn mới (Hỗ trợ cả nhiều tab)
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({
    tabManager: persistentMultipleTabManager()
  })
});

export const storage = getStorage(app);
export const auth = getAuth(app);