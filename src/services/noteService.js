import { createDoc, updateDocById, deleteDocById, subscribeToCollection } from '../firebase/firestore';

const COLLECTION = 'notes';

export function subscribeToNotes(uid, callback) {
  return subscribeToCollection(uid, COLLECTION, callback, { orderByField: 'updatedAt', direction: 'desc' });
}

export async function addNote(uid, note) {
  return createDoc(uid, COLLECTION, {
    title: note.title,
    content: note.content || '',
    pinned: false,
    archived: false,
  });
}

export async function updateNote(uid, id, data) {
  return updateDocById(uid, COLLECTION, id, data);
}

export async function togglePin(uid, id, pinned) {
  return updateDocById(uid, COLLECTION, id, { pinned });
}

export async function toggleArchive(uid, id, archived) {
  return updateDocById(uid, COLLECTION, id, { archived });
}

export async function deleteNote(uid, id) {
  return deleteDocById(uid, COLLECTION, id);
}
