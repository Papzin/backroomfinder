import { useCallback, useEffect, useState } from 'react';
import type { Auth, User } from 'firebase/auth';
import { firebaseConfig } from './firebase-config';

/**
 * Admin sign-in with Firebase Authentication (email + password).
 * Only emails listed in VITE_ADMIN_EMAILS (comma separated) count as admins: Firebase lets anyone
 * create an account with the public API key, so being signed in is not enough on its own.
 * Firebase is loaded only in the browser, never during server rendering.
 */
export const adminEmails = String(import.meta.env['VITE_ADMIN_EMAILS'] ?? '')
  .split(',').map(e => e.trim().toLowerCase()).filter(Boolean);

export function isAdminEmail(email: string | null | undefined, allowed = adminEmails) {
  return Boolean(email) && allowed.includes(email!.toLowerCase());
}

let authPromise: Promise<Auth> | null = null;
function getAuthClient() {
  authPromise ??= Promise.all([import('firebase/app'), import('firebase/auth')]).then(([app, auth]) => {
    const firebaseApp = app.getApps()[0] ?? app.initializeApp(firebaseConfig);
    return auth.getAuth(firebaseApp);
  });
  return authPromise;
}

const messages: Record<string, string> = {
  'auth/invalid-credential': 'That email or password is wrong.',
  'auth/invalid-login-credentials': 'That email or password is wrong.',
  'auth/wrong-password': 'That email or password is wrong.',
  'auth/user-not-found': 'That email or password is wrong.',
  'auth/invalid-email': 'Enter a valid email address.',
  'auth/user-disabled': 'This account has been disabled.',
  'auth/too-many-requests': 'Too many attempts. Wait a few minutes, or reset your password.',
  'auth/network-request-failed': 'No connection. Check your internet and try again.',
  'auth/operation-not-allowed': 'Email/password sign-in is not switched on in the Firebase console yet.',
  'auth/configuration-not-found': 'Email/password sign-in is not switched on in the Firebase console yet.',
};
export function authErrorMessage(error: unknown) {
  const code = (error as { code?: string })?.code ?? '';
  // Older Firebase SDKs report the newer INVALID_LOGIN_CREDENTIALS server error only inside the message.
  if (/INVALID_LOGIN_CREDENTIALS/.test(String((error as { message?: string })?.message))) return messages['auth/invalid-credential']!;
  return messages[code] ?? 'Sign-in failed. Please try again.';
}

export type AdminAuthStatus = 'loading' | 'signed-out' | 'not-admin' | 'admin';
export function useAdminAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AdminAuthStatus>('loading');
  useEffect(() => {
    let unsubscribe = () => {};
    let cancelled = false;
    void Promise.all([getAuthClient(), import('firebase/auth')]).then(([auth, { onAuthStateChanged }]) => {
      if (cancelled) return;
      unsubscribe = onAuthStateChanged(auth, (u: User | null) => { setUser(u); setStatus(!u ? 'signed-out' : isAdminEmail(u.email) ? 'admin' : 'not-admin'); });
    }).catch(() => { if (!cancelled) setStatus('signed-out'); });
    return () => { cancelled = true; unsubscribe(); };
  }, []);
  const signIn = useCallback(async (email: string, password: string) => {
    const [auth, { signInWithEmailAndPassword }] = await Promise.all([getAuthClient(), import('firebase/auth')]);
    await signInWithEmailAndPassword(auth, email.trim(), password);
  }, []);
  const signOut = useCallback(async () => {
    const [auth, { signOut: firebaseSignOut }] = await Promise.all([getAuthClient(), import('firebase/auth')]);
    await firebaseSignOut(auth);
  }, []);
  const resetPassword = useCallback(async (email: string) => {
    const [auth, { sendPasswordResetEmail }] = await Promise.all([getAuthClient(), import('firebase/auth')]);
    await sendPasswordResetEmail(auth, email.trim());
  }, []);
  return { user, status, signIn, signOut, resetPassword };
}
