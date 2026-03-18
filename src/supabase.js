// ═══════════════════════════════════════════
// SUPABASE CLIENT — Lucy Studio
// ═══════════════════════════════════════════
import { createClient } from '@supabase/supabase-js';

// These are PUBLIC anon keys — safe to expose in frontend
// Replace with your actual Supabase project URL and anon key
// Environment variables for production build
const SUPABASE_URL = (typeof process !== 'undefined' && process.env?.VITE_SUPABASE_URL) || import.meta.env.VITE_SUPABASE_URL || 'https://jvgnfizwjnwszrsjpiwg.supabase.co';
const SUPABASE_ANON_KEY = (typeof process !== 'undefined' && process.env?.VITE_SUPABASE_ANON_KEY) || import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imp2Z25maXp3am53c3pyc2pwaXdnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI2NzI0NzMsImV4cCI6MjA4ODI0ODQ3M30.Ro_rptmxPMxsfqJrR6zdDhAO-ICV-lkx__b_tHmubLE';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  }
});

// ── AUTH HELPERS ──────────────────────────────────

export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export async function signUp(email, password, name) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { display_name: name } }
  });
  if (error) throw error;
  return data;
}

export async function sendMagicLink(email) {
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: window.location.origin }
  });
  if (error) throw error;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getUser() {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

export function onAuthChange(callback) {
  return supabase.auth.onAuthStateChange((event, session) => {
    callback(event, session?.user || null);
  });
}

// ── RECORDINGS HELPERS ────────────────────────────

/**
 * Save a recording blob to Supabase Storage and metadata to DB
 */
export async function saveRecording({ blob, filename, avatarName, duration, userId }) {
  if (!userId) throw new Error('Usuario no autenticado');

  // 1. Upload file to storage
  const path = `${userId}/${filename}`;
  const { data: fileData, error: uploadErr } = await supabase.storage
    .from('recordings')
    .upload(path, blob, {
      contentType: blob.type || 'video/webm',
      upsert: false,
    });
  if (uploadErr) throw uploadErr;

  // 2. Get public URL
  const { data: { publicUrl } } = supabase.storage
    .from('recordings')
    .getPublicUrl(path);

  // 3. Insert metadata record
  const { data, error } = await supabase
    .from('recordings')
    .insert({
      user_id: userId,
      filename,
      storage_path: path,
      public_url: publicUrl,
      avatar_name: avatarName,
      duration_secs: duration,
      file_size_bytes: blob.size,
      mime_type: blob.type,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

/**
 * Get all recordings for the current user
 */
export async function getMyRecordings(userId) {
  const { data, error } = await supabase
    .from('recordings')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

/**
 * Delete a recording (storage + DB)
 */
export async function deleteRecording(id, storagePath) {
  // Remove from storage
  await supabase.storage.from('recordings').remove([storagePath]);
  // Remove from DB
  const { error } = await supabase.from('recordings').delete().eq('id', id);
  if (error) throw error;
}

/**
 * Increment avatars_used for the user profile
 */
export async function logAvatarUse(userId) {
  const { error } = await supabase.rpc('increment_avatar_count', { uid: userId });
  if (error) console.warn('Avatar count update failed:', error.message);
}

/**
 * Get user profile stats
 */
export async function getUserStats(userId) {
  const { data, error } = await supabase
    .from('user_profiles')
    .select('recordings_count, avatars_used_count')
    .eq('user_id', userId)
    .single();
  if (error) return { recordings_count: 0, avatars_used_count: 0 };
  return data;
}
