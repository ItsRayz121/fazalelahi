// Daily Supabase keep-alive.
//
// Supabase pauses Free-plan projects after about a week of low activity. When
// it's paused, the admin panel can't sign in and contact-form inquiries aren't
// saved. This private function runs once a day on a Vercel Schedule
// (see "schedules" in vercel.json) and reads one row, which counts as real
// database activity. It has no public URL; only Vercel's scheduler can call it.
//
// The URL and anon key are the same public values the site already ships in
// data.js. Env vars override them if the project is ever moved.
import { handleSchedule } from '@vercel/schedules';

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://dnprmvvjxbbxbnixjfye.supabase.co';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRucHJtdnZqeGJieGJuaXhqZnllIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA2NjQyNzEsImV4cCI6MjA5NjI0MDI3MX0.eKFF69rTGa2nRiRgP0XijITaPEcCjvaSMWOuhBrxbAo';

export const POST = handleSchedule(async (metadata) => {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/site_content?select=key&limit=1`, {
    headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) {
    // Throwing marks the run as failed (500) in the Schedules execution history,
    // so a paused or broken project shows up there.
    throw new Error(`Supabase keep-alive failed: HTTP ${res.status}`);
  }
  console.log(`keepalive ok (${metadata.executionId}, scheduled ${metadata.scheduledAt.toISOString()})`);
});
