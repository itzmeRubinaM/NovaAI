import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from './config';

/**
 * Uploads a user's avatar image and returns its public download URL.
 * @param {string} uid
 * @param {File} file
 */
export async function uploadAvatar(uid, file) {
  const extension = file.name.split('.').pop();
  const avatarRef = ref(storage, `avatars/${uid}/avatar.${extension}`);
  await uploadBytes(avatarRef, file);
  return getDownloadURL(avatarRef);
}

export async function deleteAvatar(uid, extension = 'jpg') {
  try {
    const avatarRef = ref(storage, `avatars/${uid}/avatar.${extension}`);
    await deleteObject(avatarRef);
  } catch {
    /* avatar may not exist — safe to ignore */
  }
}
