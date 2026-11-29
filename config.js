/* Serenity backend settings. The publishable key is safe to ship in a browser; data access is limited by
   row-level security and server functions in the Supabase project "mykaa-shopping-demo".
   On Netlify, set MYKAA_SUPABASE_URL / MYKAA_SUPABASE_KEY to override these at build time (see README). */
window.MYKAA_CONFIG = {
  supabaseUrl: 'https://cdsqbhawjsoirbwvwatj.supabase.co',
  supabaseKey: 'sb_publishable_xRXULMZsWlAYnPVcp4SrNg_ZBywTBDB'
};
