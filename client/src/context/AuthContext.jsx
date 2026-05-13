import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import { createContext, useCallback, useEffect, useMemo, useReducer } from 'react';
import api from '../api/backend.js';
import { auth, googleProvider, hasFirebaseConfig, missingFirebaseEnv } from '../firebase/config.js';

export const AuthContext = createContext(null);

const initialState = {
  currentUser: null,
  profile: null,
  loading: hasFirebaseConfig,
  error: '',
};

const reducer = (state, action) => {
  switch (action.type) {
    case 'AUTH_READY':
      return { ...state, loading: false, currentUser: action.user };
    case 'PROFILE_SYNCED':
      return { ...state, profile: action.profile, error: '' };
    case 'ERROR':
      return { ...state, error: action.error, loading: false };
    case 'SIGN_OUT':
      return { ...state, currentUser: null, profile: null, loading: false, error: '' };
    default:
      return state;
  }
};

const mapAuthError = (error) => {
  const code = error?.code || '';
  if (code.includes('invalid-credential') || code.includes('wrong-password')) return 'Invalid email or password.';
  if (code.includes('user-not-found')) return 'No account exists for this email.';
  if (code.includes('email-already-in-use')) return 'An account already exists for this email.';
  if (code.includes('popup-closed')) return 'Google sign-in was closed before completion.';
  return error?.message || 'Authentication failed. Please try again.';
};

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const syncProfile = useCallback(async (user) => {
    if (!user) return null;
    const response = await api.post('/api/auth/register', {});
    dispatch({ type: 'PROFILE_SYNCED', profile: response.data });
    return response.data;
  }, []);

  useEffect(() => {
    if (!auth) return undefined;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      dispatch({ type: 'AUTH_READY', user });
      if (user) {
        try {
          await syncProfile(user);
        } catch (error) {
          dispatch({ type: 'ERROR', error: error.message || 'Unable to sync profile with StreamVault API.' });
        }
      }
    });

    return unsubscribe;
  }, [syncProfile]);

  const signIn = async (email, password) => {
    if (!auth) throw new Error(`Missing Firebase config: ${missingFirebaseEnv.join(', ')}`);
    try {
      const credential = await signInWithEmailAndPassword(auth, email, password);
      await syncProfile(credential.user);
      return credential.user;
    } catch (error) {
      throw new Error(mapAuthError(error));
    }
  };

  const signUp = async (email, password) => {
    if (!auth) throw new Error(`Missing Firebase config: ${missingFirebaseEnv.join(', ')}`);
    try {
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      await syncProfile(credential.user);
      return credential.user;
    } catch (error) {
      throw new Error(mapAuthError(error));
    }
  };

  const signInWithGoogle = async () => {
    if (!auth || !googleProvider) throw new Error(`Missing Firebase config: ${missingFirebaseEnv.join(', ')}`);
    try {
      const credential = await signInWithPopup(auth, googleProvider);
      await syncProfile(credential.user);
      return credential.user;
    } catch (error) {
      throw new Error(mapAuthError(error));
    }
  };

  const signOut = async () => {
    if (auth) await firebaseSignOut(auth);
    dispatch({ type: 'SIGN_OUT' });
  };

  const value = useMemo(
    () => ({
      ...state,
      hasFirebaseConfig,
      missingFirebaseEnv,
      signIn,
      signUp,
      signInWithGoogle,
      signOut,
    }),
    [state]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

