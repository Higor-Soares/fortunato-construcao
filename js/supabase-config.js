import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const SUPABASE_URL = 'https://rdddystoqhbqnqnxqotk.supabase.co';
const SUPABASE_KEY = 'sb_publishable_iOwxMKcoOZBpbjS8Mdul3g_E2rFx7tM';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
export const BUCKET_NAME = 'fortunato-image';
export const TABLE_NAME = 'grupo-fortunato';
export const SETTINGS_TABLE = 'admin_settings';
