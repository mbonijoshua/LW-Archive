const iconFallbacks = {
  add: '+',
  add_business: '+',
  add_photo_alternate: '+',
  arrow_back: '\u2190',
  arrow_forward: '\u2192',
  article: '\u2261',
  audio_file: '\u266A',
  check_circle: '\u2713',
  close: '\u00D7',
  description: '\u2261',
  download: '\u2193',
  folder_off: '\u25A1',
  folder_shared: '\u25A6',
  home: '\u2302',
  library_music: '\u266B',
  location_on: '\u25CF',
  menu: '\u2630',
  music_off: '\u266B',
  photo_library: '\u25A7',
  play_arrow: '\u25B6',
  search: '\u2315',
  search_off: '\u2205',
  upload_file: '\u2191',
  video_call: '\u25B6',
  video_library: '\u25B6',
  videocam_off: '\u25A1',
  visibility: '\u25C9',
};

document.querySelectorAll('.material-symbols-outlined').forEach((icon) => {
  icon.textContent = iconFallbacks[icon.textContent.trim()] || icon.textContent;
});

document.querySelectorAll('dialog').forEach((dialog) => {
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) {
      dialog.close();
    }
  });
});

const portalLinkAssemblyId = new URLSearchParams(window.location.search).get('assembly');
if (portalLinkAssemblyId) {
  const portalPages = new Set([
    'assembly.html',
    'audios.html',
    'photos.html',
    'reports.html',
    'videos.html'
  ]);
  document.querySelectorAll('a[href]').forEach((link) => {
    const url = new URL(link.href, window.location.href);
    const page = url.pathname.split('/').pop();
    if (url.origin === window.location.origin && portalPages.has(page)) {
      url.searchParams.set('assembly', portalLinkAssemblyId);
      link.href = url.href;
    }
  });

  const staticPortalAssemblies = {
    'santa-assembly': {
      name: 'Santa Assembly',
      town: 'Santa',
      division: 'Mezam Division',
      region: 'North-West'
    },
    'bamenda-assembly': {
      name: 'Bamenda Assembly',
      town: 'Bamenda',
      division: 'Mezam Division',
      region: 'North-West'
    }
  };

  async function updatePortalBranding() {
    let assembly = staticPortalAssemblies[portalLinkAssemblyId];

    if (!assembly) {
      try {
        assembly = await window.lifeWordSupabaseService.getAssembly(portalLinkAssemblyId);
      } catch (error) {
        console.error('Unable to load portal assembly branding.', error);
        return;
      }

      if (!assembly) {
        console.error(`No assembly found for portal id "${portalLinkAssemblyId}".`);
        return;
      }
    }

    const name = assembly.name;
    const location = `${assembly.town}, ${assembly.division}, ${assembly.region} Region`;
    const pageTitle = document.title.split(' — ')[0];
    document.title = `${pageTitle} — ${name} | Life Word Archive`;

    const mobileHeaderName = document.querySelector(
      'body > div > header span:not(.material-symbols-outlined)'
    );
    if (mobileHeaderName) mobileHeaderName.textContent = name;

    const sidebarIdentity = document.querySelector('body > div > aside > div:nth-child(2)');
    if (sidebarIdentity) {
      const sidebarName = sidebarIdentity.querySelector('span:first-child');
      const sidebarLocation = sidebarIdentity.querySelector('span:last-child');
      if (sidebarName) sidebarName.textContent = name;
      if (sidebarLocation) sidebarLocation.textContent = location;
    }

    const mobileNavTitle = document.getElementById('mobile-nav-title');
    if (mobileNavTitle) mobileNavTitle.textContent = name;
  }

  updatePortalBranding();
}

document.querySelectorAll('[data-menu-toggle]').forEach((toggle) => {
  const dialog = document.getElementById(toggle.dataset.dialog);
  const icon = toggle.querySelector('[data-menu-icon]');

  toggle.addEventListener('click', () => {
    icon.textContent = iconFallbacks.close;
  });

  dialog.addEventListener('close', () => {
    icon.textContent = iconFallbacks.menu;
  });
});
