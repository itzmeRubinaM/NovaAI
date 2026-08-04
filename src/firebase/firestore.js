import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  setDoc,
  query,
  where,
  orderBy,
  limit as fsLimit,
  serverTimestamp,
  onSnapshot,
} from 'firebase/firestore';
import { db } from './config';

/** Generic helpers for per-user Firestore subcollections, e.g. users/{uid}/tasks */

export function userCollection(uid, name) {
  return collection(db, 'users', uid, name);
}

export async function createDoc(uid, collectionName, data) {
  const ref = await addDoc(userCollection(uid, collectionName), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateDocById(uid, collectionName, id, data) {
  const ref = doc(db, 'users', uid, collectionName, id);
  await updateDoc(ref, { ...data, updatedAt: serverTimestamp() });
}

export async function deleteDocById(uid, collectionName, id) {
  const ref = doc(db, 'users', uid, collectionName, id);
  await deleteDoc(ref);
}

export async function getDocById(uid, collectionName, id) {
  const ref = doc(db, 'users', uid, collectionName, id);
  const snap = await getDoc(ref);
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function listDocs(uid, collectionName, { orderByField = 'createdAt', direction = 'desc', max = 200 } = {}) {
  const q = query(userCollection(uid, collectionName), orderBy(orderByField, direction), fsLimit(max));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export function subscribeToCollection(uid, collectionName, callback, { orderByField = 'createdAt', direction = 'desc' } = {}) {
  const q = query(userCollection(uid, collectionName), orderBy(orderByField, direction));
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  });
}

export async function getUserProfile(uid) {
  const ref = doc(db, 'users', uid);
  const snap = await getDoc(ref);
  return snap.exists() ? snap.data() : null;
}

export async function updateUserProfile(uid, data) {
  const ref = doc(db, 'users', uid);
  await setDoc(ref, { ...data, updatedAt: serverTimestamp() }, { merge: true });
}

export { where };
