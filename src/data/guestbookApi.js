import { ROOM_DATA } from './roomData.js';

const STORAGE_KEY = 'qiushaoyao_room_guestbook_v1';
const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL || '')
  .trim()
  .replace(/\/rest\/v1\/?$/i, '')
  .replace(/\/+$/, '');
const SUPABASE_ANON_KEY = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

export function isCloudGuestbookEnabled() {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

export function loadLocalNotes() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return [...ROOM_DATA.defaultGuestbook];
}

export function saveLocalNotes(notes) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  } catch {
    // ignore storage errors
  }
}

function buildAuthHeaders(extra = {}) {
  const headers = { apikey: SUPABASE_ANON_KEY, ...extra };
  // Legacy anon JWT keys (eyJ...) accept Bearer; new sb_publishable_ keys only need apikey
  if (SUPABASE_ANON_KEY.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${SUPABASE_ANON_KEY}`;
  }
  return headers;
}

export async function fetchGuestbookNotes() {
  const local = loadLocalNotes();
  if (!isCloudGuestbookEnabled()) return local;

  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/guestbook_notes?select=id,author,message,date_label,created_at&order=created_at.desc&limit=80`,
      { headers: buildAuthHeaders() }
    );
    if (!res.ok) return local;
    const rows = await res.json();
    if (!Array.isArray(rows) || rows.length === 0) return local;
    const mapped = rows.map((r) => ({
      id: String(r.id),
      author: r.author || '路过的朋友',
      message: r.message || '',
      date: r.date_label || '',
      color: 'yellow'
    }));
    saveLocalNotes(mapped);
    return mapped;
  } catch {
    return local;
  }
}

export async function postGuestbookNote({ author, message, date }) {
  const optimistic = {
    id: `note-${Date.now()}`,
    author,
    message,
    date,
    color: 'yellow'
  };
  const updatedLocal = [optimistic, ...loadLocalNotes()];
  saveLocalNotes(updatedLocal);

  if (!isCloudGuestbookEnabled()) {
    return { ok: true, synced: false, notes: updatedLocal };
  }

  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/guestbook_notes`, {
      method: 'POST',
      headers: buildAuthHeaders({
        'Content-Type': 'application/json',
        Prefer: 'return=minimal'
      }),
      body: JSON.stringify({
        author: author.slice(0, 24),
        message: message.slice(0, 160),
        date_label: date
      })
    });
    if (!res.ok) {
      return { ok: true, synced: false, notes: updatedLocal };
    }
    const fresh = await fetchGuestbookNotes();
    return { ok: true, synced: true, notes: fresh };
  } catch {
    return { ok: true, synced: false, notes: updatedLocal };
  }
}
