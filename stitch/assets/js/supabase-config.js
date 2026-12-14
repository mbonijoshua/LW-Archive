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

  const isLocal = window.location.protocol === 'file:' ||
    ['localhost', '127.0.0.1'].includes(window.location.hostname);
  const environment = isLocal ? environments.local : environments.hosted;

  window.lifeWordSupabase = window.supabase.createClient(
    environment.url,
    environment.publishableKey
  );
  window.lifeWordSupabaseConfig = environment;
})();
