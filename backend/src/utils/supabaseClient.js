const { createClient } = require('@supabase/supabase-js');
const logger = require('./logger');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

let supabase = null;

function getSupabase() {
  if (!supabase) {
    if (!supabaseUrl || !supabaseServiceKey) {
      logger.warn('Supabase no configurado (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY). Auth y usuarios deshabilitados.');
      return null;
    }
    supabase = createClient(supabaseUrl, supabaseServiceKey);
  }
  return supabase;
}

module.exports = { getSupabase };
