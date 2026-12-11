import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
} from 'firebase/auth';

import { auth } from '../../services/firebase/firebase.config';
import { createUserDocument } from '../../services/firebase/firestore.service';

export async function registerUser(email: string, password: string, displayName: string) {
  console.log('1. Starting Firebase registration');

  const userCredential = await createUserWithEmailAndPassword(auth, email, password);

  console.log('2. Authentication account created:', userCredential.user.uid);

  await createUserDocument(userCredential.user.uid, email, displayName);

  console.log('3. Firestore profile created');

  return userCredential.user;
}
export async function loginUser(email: string, password: string) {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);

  return userCredential.user;
}

export async function logoutUser() {
  await signOut(auth);
}
export async function forgotPassword(email: string) {
  try {
    await sendPasswordResetEmail(auth, email);
  } catch (error) {
    console.error('Error sending password reset email:', error);
    throw error;
  }
}
