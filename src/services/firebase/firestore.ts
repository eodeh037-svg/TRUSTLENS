// Import the functions you need from the SDKs you need
import { initializeApp } from 'firebase/app';
import { getAnalytics } from 'firebase/analytics';
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: 'AIzaSyAbOEbzYSDWBoognItQZkLCRPggSMSO1Dk',
  authDomain: 'trustlens-5fb91.firebaseapp.com',
  projectId: 'trustlens-5fb91',
  storageBucket: 'trustlens-5fb91.firebasestorage.app',
  messagingSenderId: '524187462418',
  appId: '1:524187462418:web:b45bab6c297a9bf3a7e1cb',
  measurementId: 'G-YWF07RPHD9',
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
