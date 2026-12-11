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

export const createUserDocument = async (uid: string, email: string, displayName: string) => {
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

export const getUserDocument = async (uid: string) => {
  const userRef = doc(db, 'users', uid);
  const snapshot = await getDoc(userRef);

  if (!snapshot.exists()) {
    return null;
  }

  return snapshot.data();
};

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

export const getInvestigationHistory = async (uid: string) => {
  const investigationsRef = collection(db, 'users', uid, 'investigations');

  const investigationsQuery = query(investigationsRef, orderBy('createdAt', 'desc'));

  const snapshot = await getDocs(investigationsQuery);

  return snapshot.docs.map((item) => ({
    id: item.id,
    ...item.data(),
  }));
};

export const getInvestigationById = async (uid: string, investigationId: string) => {
  const investigationRef = doc(db, 'users', uid, 'investigations', investigationId);

  const snapshot = await getDoc(investigationRef);

  if (!snapshot.exists()) {
    return null;
  }

  return {
    id: snapshot.id,
    ...snapshot.data(),
  };
};
