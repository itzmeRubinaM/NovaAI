import { useAuthContext } from '../context/AuthContext';

/**
 * Convenience hook exposing the current auth state and profile.
 * Wraps AuthContext so components don't need to import context directly.
 */
export function useAuth() {
  return useAuthContext();
}

export default useAuth;
