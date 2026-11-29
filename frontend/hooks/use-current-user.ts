'use client';

import { useEffect, useState } from 'react';
import { authService } from '@/lib/api/auth';

export function useCurrentUser() {
  const [user, setUser] = useState<ReturnType<typeof authService.getCurrentUser>>(null);
  const [ready, setReady] = useState(false);

  // Read localStorage only after mount to avoid a server/client hydration mismatch
  useEffect(() => {
    const reloadUser = () => setUser(authService.getCurrentUser());
    reloadUser();
    setReady(true);
    window.addEventListener('auth-user-updated', reloadUser);
    return () => window.removeEventListener('auth-user-updated', reloadUser);
  }, []);

  const firstName = user?.profile?.firstName?.trim() ?? '';
  const lastName = user?.profile?.lastName?.trim() ?? '';
  const fullName = [firstName, lastName].filter(Boolean).join(' ') || user?.email || 'Guest';
  const initials =
    ((firstName[0] ?? '') + (lastName[0] ?? '')).toUpperCase() ||
    (user?.email?.[0] ?? '?').toUpperCase();
  const avatar = user?.profile?.avatar;

  return { user, ready, role: user?.role ?? 'user', firstName: firstName || fullName, fullName, initials, avatar };
}
