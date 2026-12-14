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
