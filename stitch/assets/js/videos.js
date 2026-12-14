document.addEventListener('input', (event) => {
  if (event.target.dataset.filter !== 'videos') return;
  filterVideos();
});

document.addEventListener('change', (event) => {
  if (event.target.dataset.filter !== 'videos') return;
  filterVideos();
});

function filterVideos() {
  const query = document.getElementById('video-search').value.trim().toLowerCase();
  const date = document.getElementById('video-date-filter').value;
  const cards = document.querySelectorAll('.video-card');
  let visible = 0;

  cards.forEach((card) => {
    const show =
      (!query || card.dataset.title.includes(query)) &&
      (!date || card.dataset.date === date);
    card.hidden = !show;
    if (show) visible++;
  });

  document.getElementById('empty-videos').hidden = visible > 0;
}

document.addEventListener('submit', (event) => {
  if (event.target.dataset.submit !== 'video-upload') return;

  event.preventDefault();
  const wrap = document.getElementById('upload-progress-wrap');
  const bar = document.getElementById('upload-bar');
  const pct = document.getElementById('upload-percent');
  const title = document.getElementById('new-video-title').value || 'New Video';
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
    case 'open-video':
      document.getElementById('video-modal-title').textContent =
        control.dataset.title;
      document.getElementById('video-modal-date').textContent =
        'Uploaded ' + control.dataset.date;
      document.getElementById('video-modal-poster').src = control.dataset.src;
      document.getElementById('video-modal').showModal();
      break;
  }
});
