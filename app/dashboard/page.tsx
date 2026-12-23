'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { Alert, Box, Button, CircularProgress, Paper, Stack, TextField, Typography } from '@mui/material';
import { auth, db } from '../firebase/firebase';
import AdminTheme from '../admin/ui/AdminTheme';
import { AdminThemeToggle, Brand } from '../admin/ui/AdminShell';
import { v } from '../admin/ui/tokens';

// Original light background of this screen: Tailwind gray-100 (`bg-gray-100`
// on the old login wrapper) behind a white card. Dark mode uses the console's
// dark canvas and surface.
const PAGE_BG_LIGHT = '#f3f4f6';

/**
 * Admin sign-in, and nothing else. This page used to also be a settings panel
 * (packages, heroImages, settings/ads) the app never reads, plus a "Register"
 * form that created users documents in a shape the app can't load (ISO
 * createdAt, no username/referralCode, which UserModel.fromJson requires,
 * dreamer-x-day lib/models/user_model.dart:70-80). Both are gone: an admin is
 * an existing app user whose users/{uid}.isAdmin is true.
 *
 * No public-site navigation either; the logo links back to the site.
 */

function messageFor(code: string): string {
  switch (code) {
    case 'auth/invalid-email':
      return 'That email address is not valid.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Email or password is incorrect.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Wait a few minutes and try again.';
    case 'auth/network-request-failed':
      return 'No connection. Check your network and try again.';
    default:
      return 'Sign-in failed. Please try again.';
  }
}

async function isAdmin(uid: string): Promise<boolean> {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() && snap.data()?.isAdmin === true;
}

function Login() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // Already signed in as an admin → straight to the console. A signed-in
  // non-admin is signed out here so they can't sit in a half state.
  useEffect(() => {
    return onAuthStateChanged(auth, async (user) => {
      if (!user) return setChecking(false);
      try {
        if (await isAdmin(user.uid)) return router.replace('/admin');
        await signOut(auth);
        setError('This account does not have admin access.');
      } catch {
        await signOut(auth).catch(() => {});
        setError('Could not check admin access. Please try again.');
      }
      setBusy(false);
      setChecking(false);
    });
  }, [router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return setError('Enter your email and password.');
    setError('');
    setBusy(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      // onAuthStateChanged above does the admin check and the redirect.
    } catch (err) {
      setError(messageFor(err && typeof err === 'object' && 'code' in err ? String((err as { code: unknown }).code) : ''));
      setBusy(false);
    }
  };

  return (
    <Box
      component="main"
      sx={{
        minHeight: '100vh',
        bgcolor: v.canvas,
        'html:not(.dark) &': { bgcolor: PAGE_BG_LIGHT },
        color: v.fg,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        px: 2,
        py: 'calc(env(safe-area-inset-top, 0px) + 24px)',
        position: 'relative',
      }}
    >
      <Box sx={{ position: 'absolute', top: 'calc(env(safe-area-inset-top, 0px) + 8px)', right: 8 }}>
        <AdminThemeToggle />
      </Box>
      <Paper variant="outlined" sx={{ width: '100%', maxWidth: 400, p: { xs: 3, sm: 4 }, borderColor: v.line, bgcolor: v.surface }}>
        <Box sx={{ mb: 3 }}>
          <Brand />
        </Box>
        <Typography component="h1" sx={{ fontSize: 22, fontWeight: 600, mb: 0.5 }}>
          Admin sign-in
        </Typography>
        <Typography variant="body2" sx={{ color: v.muted, mb: 3 }}>
          Use the DreamerxDay account that has admin access.
        </Typography>
        {checking ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress aria-label="Checking sign-in" />
          </Box>
        ) : (
          <Stack component="form" spacing={2} onSubmit={submit} noValidate>
            {error && (
              <Alert severity="error" variant="outlined" sx={{ borderColor: v.line, color: v.fgSoft }}>
                {error}
              </Alert>
            )}
            <TextField label="Email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} fullWidth size="medium" autoFocus />
            <TextField
              label="Password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              fullWidth
              size="medium"
            />
            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={busy}
 startIcon={busy ? <CircularProgress size={16} color="inherit" /> : undefined}>
              {busy ? 'Signing in…' : 'Sign in'}
            </Button>
          </Stack>
        )}
      </Paper>
    </Box>
  );
}

export default function Dashboard() {
  return (
    <AdminTheme>
      <Login />
    </AdminTheme>
  );
}
