document.addEventListener('input', (event) => {
  if (event.target.dataset.filter !== 'audios') return;
  filterAudios();
});

document.addEventListener('change', (event) => {
  if (event.target.dataset.filter !== 'audios') return;
  filterAudios();
});

function filterAudios() {
  const query = document.getElementById('audio-search').value.trim().toLowerCase();
  const date = document.getElementById('audio-date-filter').value;
  const rows = document.querySelectorAll('.audio-row');
  let visible = 0;

  rows.forEach((row) => {
    const show =
      (!query || row.dataset.title.includes(query)) &&
      (!date || row.dataset.date === date);
    row.hidden = !show;
    if (show) visible++;
  });

  document.getElementById('empty-audios').hidden = visible > 0;
}

document.addEventListener('submit', (event) => {
  if (event.target.dataset.submit !== 'audio-upload') return;

  event.preventDefault();
  const wrap = document.getElementById('upload-progress-wrap');
  const bar = document.getElementById('upload-bar');
  const pct = document.getElementById('upload-percent');
  const title = document.getElementById('new-audio-title').value || 'New Recording';
  wrap.hidden = false;
  let progress = 0;

  const timer = setInterval(() => {
    progress += 25;
    bar.style.width = progress + '%';
    pct.textContent = progress + '%';

    if (progress >= 100) {
      clearInterval(timer);
      setTimeout(() => {
        document.getElementById('upload-modal').close();
        wrap.hidden = true;
        bar.style.width = '0%';
        document.getElementById('uploaded-name').textContent = title;
        document.getElementById('upload-confirmation').hidden = false;
      }, 200);
    }
  }, 150);
});

document.addEventListener('click', (event) => {
  const control = event.target.closest('[data-action]');
  if (!control) return;

  const dialog = document.getElementById(control.dataset.dialog);

  switch (control.dataset.action) {
    case 'show-dialog':
      dialog.showModal();
      break;
    case 'close-dialog':
      dialog.close();
      break;
    case 'dismiss-confirmation':
      control.parentElement.hidden = true;
      break;
    case 'toggle-audio': {
      const icon = control.querySelector('.material-symbols-outlined');
      const isPlaying = icon.textContent.trim() === 'pause';

      document.querySelectorAll('.audio-row .material-symbols-outlined').forEach((el) => {
        if (el.textContent.trim() === 'pause') el.textContent = 'play_arrow';
      });

      icon.textContent = isPlaying ? 'play_arrow' : 'pause';
      break;
    }
  }
});
