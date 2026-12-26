import { env } from './config/env.js';
import { supabase } from './config/supabase.js';
import app from './app.js';

async function startServer() {
  const { error } = await supabase
    .from('demo_requests')
    .select('id', { head: true, count: 'exact' });

  if (error) {
    console.warn(
      'Warning: Supabase reachable check failed. Did you run server/supabase/schema.sql?',
      error.message
    );
  } else {
    console.log('Connected to Supabase.');
  }

  app.listen(env.port, () => {
    console.log(`BrightPath API running on http://localhost:${env.port}`);
  });
}

// On Vercel, Express runs as a serverless handler via default export instead of app.listen()
if (!process.env.VERCEL) {
  startServer();
}

export default app;
