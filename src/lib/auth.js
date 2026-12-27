import { supabase } from './supabase';
import { GoogleSignin } from '@react-native-google-signin/google-signin';



export async function signUp(email, password) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: 'https://vibes-official-community.onrender.com/confirmed',
    },
  });
  if (error) throw error;
  return data;
}

export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}



GoogleSignin.configure({
  webClientId: '1077769601215-s0sch40hg3hoh8mampuds6eqmklcfmdr.apps.googleusercontent.com',
});


export async function signInWithGoogle() {
  await GoogleSignin.hasPlayServices();
  const result = await GoogleSignin.signIn();
  const idToken = result.data?.idToken;
  if (!idToken) throw new Error('No ID token');

  const { error } = await supabase.auth.signInWithIdToken({
    provider: 'google',
    token: idToken,
  });
  if (error) throw error;
}

export async function sendResetEmail(email) {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
   redirectTo: 'https://vibes-official-community.onrender.com/passwordupdate?from=app',
  });
  if (error) throw error;
}

export async function deleteAccount() {
  const { data: { session } } = await supabase.auth.getSession();
  const res = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/me`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${session.access_token}` },
  });
  if (!res.ok) throw new Error('Could not delete account');
  await supabase.auth.signOut();
}