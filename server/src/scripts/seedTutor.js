import 'dotenv/config';
import bcrypt from 'bcrypt';
import { createClient } from '@supabase/supabase-js';

const {
  SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY,
  SEED_TUTOR_NAME = 'BrightPath Tutor',
  SEED_TUTOR_EMAIL,
  SEED_TUTOR_PHONE = '',
  SEED_TUTOR_PASSWORD,
} = process.env;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in server/.env');
  process.exit(1);
}

if (!SEED_TUTOR_EMAIL || !SEED_TUTOR_PASSWORD) {
  console.error('Set SEED_TUTOR_EMAIL and SEED_TUTOR_PASSWORD in server/.env first.');
  process.exit(1);
}

if (SEED_TUTOR_PASSWORD.length < 8) {
  console.error('SEED_TUTOR_PASSWORD must be at least 8 characters long.');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

async function seedTutor() {
  const email = SEED_TUTOR_EMAIL.trim().toLowerCase();
  const passwordHash = await bcrypt.hash(SEED_TUTOR_PASSWORD, 12);

  const { data, error } = await supabase
    .from('users')
    .upsert(
      {
        name: SEED_TUTOR_NAME.trim(),
        email,
        phone: SEED_TUTOR_PHONE.trim(),
        password_hash: passwordHash,
        role: 'tutor',
        is_active: true,
      },
      { onConflict: 'email' }
    )
    .select('id, name, email, role')
    .single();

  if (error) {
    console.error('Failed to seed tutor account:', error.message);
    process.exitCode = 1;
    return;
  }

  console.log('Tutor account ready:');
  console.log(`  ID:    ${data.id}`);
  console.log(`  Name:  ${data.name}`);
  console.log(`  Email: ${data.email}`);
  console.log(`  Role:  ${data.role}`);
}

seedTutor().catch((err) => {
  console.error('Unexpected error seeding tutor:', err.message);
  process.exitCode = 1;
});
