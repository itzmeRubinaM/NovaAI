import { createDoc, updateDocById, deleteDocById, subscribeToCollection } from '../firebase/firestore';

const COLLECTION = 'tasks';

export function subscribeToTasks(uid, callback) {
  return subscribeToCollection(uid, COLLECTION, callback, { orderByField: 'createdAt', direction: 'desc' });
}

export async function addTask(uid, task) {
  return createDoc(uid, COLLECTION, {
    title: task.title,
    description: task.description || '',
    priority: task.priority || 'medium',
    category: task.category || 'General',
    dueDate: task.dueDate || null,
    completed: false,
  });
}

export async function updateTask(uid, id, data) {
  return updateDocById(uid, COLLECTION, id, data);
}

export async function toggleTaskComplete(uid, id, completed) {
  return updateDocById(uid, COLLECTION, id, { completed });
}

export async function deleteTask(uid, id) {
  return deleteDocById(uid, COLLECTION, id);
}
