document.addEventListener('change', (event) => {
  if (event.target.dataset.filter !== 'photos') return;

  const month = document.getElementById('photo-month').value;
  const year = document.getElementById('photo-year').value;
  const groups = document.querySelectorAll('.photo-group');
  let visible = 0;

  groups.forEach((group) => {
    const show =
      (!month || group.dataset.month === month) &&
      (!year || group.dataset.year === year);
    group.hidden = !show;
    if (show) visible++;
  });

  document.getElementById('empty-photos').hidden = visible > 0;
});

document.addEventListener('submit', (event) => {
  if (event.target.dataset.submit !== 'photo-upload') return;

  event.preventDefault();
  const wrap = document.getElementById('upload-progress-wrap');
  const bar = document.getElementById('upload-bar');
  const pct = document.getElementById('upload-percent');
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
    case 'open-photo':
      document.getElementById('photo-modal-img').src = control.dataset.src;
      document.getElementById('photo-modal-title').textContent = control.dataset.title;
      document.getElementById('photo-modal-date').textContent =
        'Uploaded ' + control.dataset.date;
      document.getElementById('photo-download-link').href = control.dataset.src;
      document.getElementById('photo-modal').showModal();
      break;
  }
});
