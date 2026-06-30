// ============================================================
//  CHAMPIONS SPORTS ACADEMY — SUPABASE CONFIGURATION
//  Fill in YOUR Supabase Project URL and Anon Key below.
//  Get these from: Supabase Dashboard → Project Settings → API
// ============================================================

const SUPABASE_URL  = 'https://pqriezwnbtgrvnduubpu.supabase.co';
const SUPABASE_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBxcmllenduYnRncnZuZHV1YnB1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI3NjQ1MjAsImV4cCI6MjA5ODM0MDUyMH0.HglLevpiZ-zI6AXhXi7IubxScMUxVrCsMCt6NnfYmp8';

// Storage bucket name (create this in Supabase → Storage)
const STORAGE_BUCKET = 'gallery';

// ── DO NOT EDIT BELOW THIS LINE ──────────────────────────────
const CONFIG_READY = (
  SUPABASE_URL  !== 'https://YOUR_PROJECT_ID.supabase.co' &&
  SUPABASE_ANON !== 'YOUR_ANON_KEY_HERE'
);
