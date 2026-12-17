(function initializeSupabase() {
  if (!window.supabase) {
    throw new Error('Supabase browser client failed to load.');
  }

  const environments = {
    local: {
      url: 'http://127.0.0.1:54321',
      publishableKey: 'sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH'
    },
    hosted: {
      url: 'https://zirlmhtzbaxqfylfrqdf.supabase.co',
      publishableKey: 'sb_publishable_1me8_UutMI_UwHsYH_R0TA_pn-IoHb_'
    }
  };

  const useLocal = new URLSearchParams(window.location.search).get('supabase') === 'local';
  const environment = useLocal ? environments.local : environments.hosted;

  window.lifeWordSupabase = window.supabase.createClient(
    environment.url,
    environment.publishableKey,
    {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    }
  );
  window.lifeWordSupabaseConfig = environment;
})();
