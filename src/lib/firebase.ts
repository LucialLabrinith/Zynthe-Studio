import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  getDocFromServer,
  collection,
  query,
  where,
  getDocs,
  limit,
  onSnapshot,
  deleteDoc,
  serverTimestamp,
} from 'firebase/firestore';

import configData from '../../firebase-applet-config.json';

export const STUDIO_OWNER_EMAIL = 'zynthestudio@gmail.com';
const AUTHORIZED_OWNER_EMAILS = ['zynthestudio@gmail.com', 'divyaam2008@gmail.com'];
export const isAuthorizedOwnerEmail = (email?: string | null): boolean =>
  Boolean(email && AUTHORIZED_OWNER_EMAILS.includes(email.trim().toLowerCase()));
export const STUDIO_OWNER_PASSWORD = 'animefanme';

const firebaseConfig = {
  apiKey: configData.apiKey,
  authDomain: configData.authDomain,
  projectId: configData.projectId,
  storageBucket: configData.storageBucket,
  messagingSenderId: configData.messagingSenderId,
  appId: configData.appId,
  measurementId: configData.measurementId,
};

// Initialize Firebase App singleton
export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Initialize Firebase Auth
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

// Initialize Firestore with configured databaseId if provided
export const db = configData.firestoreDatabaseId
  ? getFirestore(app, configData.firestoreDatabaseId)
  : getFirestore(app);

// Test Firestore connection on boot (per Firebase skill guidelines)
export async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Zynthe Studio: Firebase client is offline, check connection.');
    }
  }
}
testConnection();

// Persist Zynthe Studio metadata in Firestore (runs only when studio owner is authenticated)
export async function initializeStudioMetadata() {
  if (!auth.currentUser || !isAuthorizedOwnerEmail(auth.currentUser.email)) {
    return;
  }
  try {
    const studioRef = doc(db, 'studio', 'info');
    await setDoc(
      studioRef,
      {
        name: 'Zynthe Studio',
        studioName: 'Zynthe Studio',
        displayName: 'Zynthe Studio',
        tagline: 'Create. Innovate. Evolve.',
        positioning: 'AI-assisted creative production. Human-led art direction.',
        email: 'zynthestudio@gmail.com',
        databaseId: configData.firestoreDatabaseId,
        projectId: configData.projectId,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (err) {
    console.warn('Studio metadata sync note:', err);
  }
}

// Sign In with Google (Restricted to Studio Owner)
export async function signInWithGoogle(): Promise<FirebaseUser | null> {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;
    if (user) {
      // Check if the user is the authorized studio owner
      if (!isAuthorizedOwnerEmail(user.email)) {
        await signOut(auth);
        throw new Error('Access restricted: Only the authorized studio director is permitted to access studio management.');
      }

      // Upsert admin profile to Firestore
      const userRef = doc(db, 'users', user.uid);
      await setDoc(
        userRef,
        {
          uid: user.uid,
          email: STUDIO_OWNER_EMAIL,
          displayName: 'Zynthe Studio',
          photoURL: user.photoURL || '',
          role: 'studio_owner',
          lastLoginAt: new Date().toISOString(),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      void initializeStudioMetadata();
    }
    return user;
  } catch (err: any) {
    console.error('Google Sign-In error:', err);
    throw err;
  }
}

// Sign Out
export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

// Persist Enquiry to Firestore
export async function saveEnquiryToFirestore(enquiry: any): Promise<void> {
  try {
    const resolvedId = String(enquiry?.id || enquiry?.enquiryId || `ZYN-${Date.now().toString(36).toUpperCase()}`);
    const enquiryRef = doc(db, 'enquiries', resolvedId);
    await setDoc(enquiryRef, {
      enquiryId: resolvedId,
      userId: String(enquiry?.userId || 'guest'),
      userEmail: String(enquiry?.email || ''),
      fullName: String(enquiry?.fullName || ''),
      brandName: String(enquiry?.brandName || ''),
      email: String(enquiry?.email || ''),
      country: String(enquiry?.country || ''),
      phone: String(enquiry?.phone || ''),
      businessCategory: String(enquiry?.businessCategory || ''),
      neededServices: Array.isArray(enquiry?.neededServices) ? enquiry.neededServices : [],
      preferredPackage: String(enquiry?.preferredPackage || ''),
      deliverableCounts: enquiry?.deliverableCounts && typeof enquiry.deliverableCounts === 'object' ? enquiry.deliverableCounts : {},
      timeline: String(enquiry?.timeline || ''),
      budget: String(enquiry?.budget || ''),
      projectDetails: String(enquiry?.projectDetails || ''),
      referenceLinks: String(enquiry?.referenceLinks || ''),
      calculatedSubtotal: Number(enquiry?.calculatedSubtotal) || 0,
      pricingSummary: String(enquiry?.pricingSummary || ''),
      hasCustomQuote: Boolean(enquiry?.hasCustomQuote),
      status: 'pending_review',
      recipientEmail: STUDIO_OWNER_EMAIL,
      createdAt: String(enquiry?.createdAt || new Date().toISOString()),
      timestamp: serverTimestamp(),
    });
  } catch (err) {
    console.error('Failed to persist enquiry to Firestore:', err);
  }
}

// Real-time listener for ALL Enquiries (for authorized Studio Owner)
export function subscribeToAllEnquiries(
  onUpdate: (enquiries: any[]) => void,
  onError?: (err: Error) => void
): () => void {
  if (!auth.currentUser || !isAuthorizedOwnerEmail(auth.currentUser.email)) {
    return () => {};
  }
  try {
    const enquiriesQuery = query(collection(db, 'enquiries'), limit(100));
    const unsubscribe = onSnapshot(
      enquiriesQuery,
      (snapshot) => {
        const list = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }));
        // Sort descending by date
        list.sort((a: any, b: any) => {
          const tA = new Date(a.createdAt || 0).getTime();
          const tB = new Date(b.createdAt || 0).getTime();
          return tB - tA;
        });
        onUpdate(list);
      },
      (error) => {
        console.warn('Real-time enquiries subscription note:', error);
        if (onError) onError(error);
      }
    );
    return unsubscribe;
  } catch (err: any) {
    console.warn('Failed to attach enquiries listener:', err);
    return () => {};
  }
}

// Real-time listener for Portfolio Projects (updates live on website for all visitors)
export function subscribeToPortfolioProjects(
  onUpdate: (projects: any[]) => void,
  onError?: (err: Error) => void
): () => void {
  try {
    const projectsQuery = query(collection(db, 'projects'), limit(50));
    const unsubscribe = onSnapshot(
      projectsQuery,
      (snapshot) => {
        const list = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }));
        onUpdate(list);
      },
      (error) => {
        console.warn('Real-time portfolio projects subscription note:', error);
        if (onError) onError(error);
      }
    );
    return unsubscribe;
  } catch (err: any) {
    console.warn('Failed to attach portfolio projects listener:', err);
    return () => {};
  }
}

// Add New Project to Firestore (Only Studio Owner)
export async function addProjectToFirestore(project: {
  id: string;
  slug?: string;
  title: string;
  category: string;
  subtitle: string;
  description: string;
  images: string[];
  deliverables: string[];
  creativeDirections?: any[];
}): Promise<void> {
  if (!auth.currentUser || !isAuthorizedOwnerEmail(auth.currentUser.email)) {
    return;
  }
  const projectRef = doc(db, 'projects', project.id);
  await setDoc(projectRef, {
    ...project,
    createdBy: STUDIO_OWNER_EMAIL,
    createdAt: new Date().toISOString(),
    timestamp: serverTimestamp(),
  });
}

// Delete Project from Firestore
export async function deleteProjectFromFirestore(projectId: string): Promise<void> {
  if (!auth.currentUser || !isAuthorizedOwnerEmail(auth.currentUser.email)) {
    return;
  }
  const projectRef = doc(db, 'projects', projectId);
  await deleteDoc(projectRef);
}

// Update Enquiry Status in Firestore
export async function updateEnquiryStatusInFirestore(
  enquiryId: string,
  status: 'pending_review' | 'contacted' | 'booked' | 'archived'
): Promise<void> {
  if (!auth.currentUser || !isAuthorizedOwnerEmail(auth.currentUser.email)) {
    return;
  }
  const enquiryRef = doc(db, 'enquiries', enquiryId);
  await setDoc(enquiryRef, { status, updatedAt: new Date().toISOString() }, { merge: true });
}

// Get User's submitted enquiries
export async function getUserEnquiries(email: string, _userId?: string) {
  if (!auth.currentUser || !email) {
    return [];
  }
  try {
    const enquiriesRef = collection(db, 'enquiries');
    const q = query(enquiriesRef, where('email', '==', email));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((docSnap) => docSnap.data());
  } catch (err) {
    console.error('Error fetching user enquiries:', err);
    return [];
  }
}

// Save Project Scope Draft
export async function saveDraftToFirestore(userId: string, draft: any): Promise<void> {
  if (!auth.currentUser || auth.currentUser.uid !== userId) {
    return;
  }
  try {
    const draftId = draft.draftId || `draft-${Date.now()}`;
    const draftRef = doc(db, 'users', userId, 'drafts', draftId);
    await setDoc(
      draftRef,
      {
        draftId,
        userId,
        brandName: draft.brandName || '',
        category: draft.category || '',
        timeline: draft.timeline || '',
        budget: draft.budget || '',
        deliverables: draft.deliverables || {},
        selectedServices: draft.selectedServices || [],
        notes: draft.notes || '',
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
  } catch (err) {
    console.error('Failed to save draft to Firestore:', err);
  }
}

// Get User's drafts
export async function getUserDrafts(userId: string) {
  if (!auth.currentUser || !userId) {
    return [];
  }
  try {
    const draftsRef = collection(db, 'users', userId, 'drafts');
    const snapshot = await getDocs(draftsRef);
    return snapshot.docs.map((docSnap) => docSnap.data());
  } catch (err) {
    console.error('Error fetching user drafts:', err);
    return [];
  }
}

// 7. Client Reviews Integration
export interface ClientReviewDoc {
  id: string;
  name: string;
  role?: string;
  company?: string;
  location?: string;
  serviceCategory: string;
  rating: number;
  review: string;
  highlightMetric?: string;
  createdAt: string;
}

export async function submitClientReview(review: Omit<ClientReviewDoc, 'id' | 'createdAt'>): Promise<ClientReviewDoc> {
  const reviewId = `rev-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
  const fullReview: ClientReviewDoc = {
    id: reviewId,
    name: review.name.trim(),
    role: review.role?.trim() || 'Client',
    company: review.company?.trim() || 'Independent Brand',
    location: review.location?.trim() || 'India',
    serviceCategory: review.serviceCategory || 'Design & Development',
    rating: Number(review.rating) || 5,
    review: review.review.trim(),
    highlightMetric: review.highlightMetric?.trim() || `${review.rating}★ Client Rating`,
    createdAt: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
  };

  try {
    const reviewRef = doc(db, 'reviews', reviewId);
    await setDoc(reviewRef, fullReview);
  } catch (err) {
    console.warn('Firestore write failed, falling back to local cache for review:', err);
  }

  // Always save in localStorage backup
  try {
    const local = JSON.parse(localStorage.getItem('arkaja_user_reviews') || '[]');
    local.unshift(fullReview);
    localStorage.setItem('arkaja_user_reviews', JSON.stringify(local));
  } catch (e) {
    // ignore local storage error
  }

  return fullReview;
}

export function subscribeToClientReviews(onUpdate: (reviews: ClientReviewDoc[]) => void) {
  try {
    const reviewsQuery = query(collection(db, 'reviews'), limit(50));
    return onSnapshot(
      reviewsQuery,
      (snapshot) => {
        const list: ClientReviewDoc[] = [];
        snapshot.forEach((docSnap) => {
          list.push(docSnap.data() as ClientReviewDoc);
        });
        onUpdate(list);
      },
      (error) => {
        console.warn('Real-time reviews subscription error (using fallback):', error.message);
        try {
          const local = JSON.parse(localStorage.getItem('arkaja_user_reviews') || '[]');
          onUpdate(local);
        } catch (e) {
          onUpdate([]);
        }
      }
    );
  } catch (err) {
    console.warn('Error setting up reviews listener:', err);
    try {
      const local = JSON.parse(localStorage.getItem('arkaja_user_reviews') || '[]');
      onUpdate(local);
    } catch (e) {
      onUpdate([]);
    }
    return () => {};
  }
}

