import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  sendEmailVerification,
  updateProfile,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  EmailAuthProvider,
  reauthenticateWithCredential,
  deleteUser,
} from 'firebase/auth';
import { doc, setDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './config';

/**
 * Register a new user with email/password, set their display name,
 * send a verification email, and create their Firestore profile document.
 */
export async function registerWithEmail({ name, email, password }) {
  const credential = await createUserWithEmailAndPassword(auth, email, password);

  await updateProfile(credential.user, { displayName: name });
  await sendEmailVerification(credential.user);

  await setDoc(doc(db, 'users', credential.user.uid), {
    uid: credential.user.uid,
    name,
    email,
    photoURL: credential.user.photoURL || null,
    theme: 'dark',
    createdAt: serverTimestamp(),
    lastLoginAt: serverTimestamp(),
    onboarded: false,
  });

  return credential.user;
}

export async function loginWithEmail({ email, password }) {
  const credential = await signInWithEmailAndPassword(auth, email, password);

  await setDoc(
    doc(db, 'users', credential.user.uid),
    { lastLoginAt: serverTimestamp() },
    { merge: true }
  );

  return credential.user;
}

export async function loginWithGoogle() {
  const provider = new GoogleAuthProvider();
  const credential = await signInWithPopup(auth, provider);

  await setDoc(
    doc(db, 'users', credential.user.uid),
    {
      uid: credential.user.uid,
      name: credential.user.displayName,
      email: credential.user.email,
      photoURL: credential.user.photoURL,
      lastLoginAt: serverTimestamp(),
    },
    { merge: true }
  );

  return credential.user;
}

export async function logout() {
  return signOut(auth);
}

export async function resetPassword(email) {
  return sendPasswordResetEmail(auth, email);
}

export async function resendVerificationEmail() {
  if (auth.currentUser) {
    return sendEmailVerification(auth.currentUser);
  }
  throw new Error('No authenticated user found.');
}

export function subscribeToAuthChanges(callback) {
  return onAuthStateChanged(auth, callback);
}

/**
 * Permanently deletes the current user's account and their Firestore profile.
 * For email/password users, `password` is required to reauthenticate first,
 * since Firebase requires a recent sign-in for destructive account actions.
 * Subcollections (tasks, notes, etc.) are not cascade-deleted from the client —
 * clean those up with a scheduled Cloud Function in production.
 */
export async function deleteAccount(password) {
  const user = auth.currentUser;
  if (!user) throw new Error('No authenticated user found.');

  const isPasswordProvider = user.providerData.some((p) => p.providerId === 'password');

  if (isPasswordProvider) {
    if (!password) throw new Error('Please enter your password to confirm account deletion.');
    const credential = EmailAuthProvider.credential(user.email, password);
    await reauthenticateWithCredential(user, credential);
  }

  await deleteDoc(doc(db, 'users', user.uid));
  await deleteUser(user);
}
