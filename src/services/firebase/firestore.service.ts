
import {
  doc,
  setDoc,
  updateDoc,
  collection,
  addDoc,
  getDocs,
  getDoc,
  query,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';

import { db } from './firebase.config';

// Create user profile
export const createUserDocument = async (
  uid: string,
  email: string,
  displayName: string
) => {
  await setDoc(doc(db, 'users', uid), {
    uid,
    email,
    displayName,
    photoURL: null,
    accountStatus: 'active',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
};

// Get user profile
export const getUserDocument = async (uid: string) => {
  const userRef = doc(db, 'users', uid);
  const snapshot = await getDoc(userRef);

  if (!snapshot.exists()) {
    return null;
  }

  return snapshot.data();
};

// Update user profile
export const updateUserDocument = async (
  uid: string,
  data: {
    displayName?: string;
    photoURL?: string | null;
  }
) => {
  await updateDoc(doc(db, 'users', uid), {
    ...data,
    updatedAt: serverTimestamp(),
  });
};

// Save investigation
export const saveInvestigation = async (
  uid: string,
  investigation: {
    title: string;
    inputType: 'text' | 'image' | 'url';
    originalText?: string;
    extractedText?: string;
    submittedUrl?: string;
    riskScore: number;
    riskLevel: 'low' | 'medium' | 'high' | 'critical';
    summary: string;
    signals: object[];
    recommendations: string[];
  }
) => {
  const investigationsRef = collection(db, 'users', uid, 'investigations');

  const docRef = await addDoc(investigationsRef, {
    ...investigation,
    analysisStatus: 'complete',
    engineVersion: '1.0.0',
    createdAt: serverTimestamp(),
    analyzedAt: serverTimestamp(),
  });

  return docRef.id;
};

// Get investigation history
export const getInvestigationHistory = async (uid: string) => {
  const investigationsRef = collection(db, 'users', uid, 'investigations');

  const investigationsQuery = query(
    investigationsRef,
    orderBy('createdAt', 'desc')
  );

  const snapshot = await getDocs(investigationsQuery);

  return snapshot.docs.map((item) => ({
    id: item.id,
    ...item.data(),
  }));
};
