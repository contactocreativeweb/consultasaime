import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyDgoUk_I7bsO7ZnPen2uPw4Pcg7EdPWyOU",
  authDomain: "consultasaimealiado.firebaseapp.com",
  projectId: "consultasaimealiado",
  storageBucket: "consultasaimealiado.firebasestorage.app",
  messagingSenderId: "566024490273",
  appId: "1:566024490273:web:de84ce8eedb32da9e80260",
  measurementId: "G-RVJYQSW1K7"
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

export { app, analytics };
