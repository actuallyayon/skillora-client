import { useEffect, useState } from 'react';

const authBaseUrl = (import.meta.env.PROD ? window.location.origin : import.meta.env.VITE_BETTER_AUTH_URL || 'http://localhost:5000').replace(/\/$/, '');

async function requestAuth(path, options) {
  const response = await fetch(`${authBaseUrl}/api/auth/${path}`, {
    credentials: 'include',
    ...options,
  });
  if (!response.ok) throw new Error('Authentication request failed');
  return response.json();
}

export async function signInEmail(email, password) {
  return requestAuth('sign-in/email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, callbackURL: `${window.location.origin}/profile`, rememberMe: true }),
  });
}

export async function signUpEmail(name, email, password) {
  return requestAuth('sign-up/email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password, callbackURL: `${window.location.origin}/profile` }),
  });
}

export async function apiRequest(path, options = {}) {
  const response = await fetch(`${authBaseUrl.replace('/api', '')}/api${path}`, {
    credentials: 'include',
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error || 'Request failed');
  return payload;
}

export function useAuthSession() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    apiRequest('/me', { signal: controller.signal })
      .then(({ user }) => {
        if (!controller.signal.aborted) setUser(user ?? null);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  return user;
}

export function signOut() {
  return requestAuth('sign-out', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{}',
  });
}

export function useSocialSignIn(destination = '/profile') {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.has('error') ? 'Sign-in could not be completed. Please try again.' : '';
  });

  async function signIn(provider) {
    if (pending) return;
    setPending(true);
    setError('');

    try {
      const { url } = await requestAuth('sign-in/social', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider,
          callbackURL: new URL(destination, window.location.origin).href,
          errorCallbackURL: new URL(window.location.pathname, window.location.origin).href,
          disableRedirect: true,
        }),
      });

      if (!url) throw new Error('Missing provider URL');
      window.location.assign(url);
    } catch {
      setError('Could not start sign-in. Please try again.');
      setPending(false);
    }
  }

  return { signIn, pending, error };
}
