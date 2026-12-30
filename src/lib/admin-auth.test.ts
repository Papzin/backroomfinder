import { describe, expect, it } from 'vitest';
import { isAdminEmail, authErrorMessage } from './admin-auth';

describe('admin access', () => {
  const allowed = ['owner@example.com'];
  it('lets listed emails in, ignoring case', () => expect(isAdminEmail('Owner@Example.com', allowed)).toBe(true));
  it('keeps other signed-in accounts out', () => expect(isAdminEmail('someone@example.com', allowed)).toBe(false));
  it('keeps everyone out when no admin is configured', () => expect(isAdminEmail('owner@example.com', [])).toBe(false));
  it('explains common sign-in errors', () => {
    expect(authErrorMessage({ code: 'auth/invalid-credential' })).toBe('That email or password is wrong.');
    expect(authErrorMessage({ code: 'auth/internal-error', message: 'Firebase: Error (auth/internal-error). INVALID_LOGIN_CREDENTIALS' })).toBe('That email or password is wrong.');
    expect(authErrorMessage({ code: 'auth/operation-not-allowed' })).toMatch(/Firebase console/);
    expect(authErrorMessage(new Error('x'))).toBe('Sign-in failed. Please try again.');
  });
});
