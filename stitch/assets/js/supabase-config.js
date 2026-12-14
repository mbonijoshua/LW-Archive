(function initializeSupabase() {
  if (!window.supabase) {
    throw new Error('Supabase browser client failed to load.');
  }

  window.lifeWordSupabase = window.supabase.createClient(
    'https://zirlmhtzbaxqfylfrqdf.supabase.co',
    'sb_publishable_1me8_UutMI_UwHsYH_R0TA_pn-IoHb_'
  );
})();
