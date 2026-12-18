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

function addAudio(file) {
  const uploadedAt = new Date(file.created_at);
  const date = uploadedAt.toISOString().slice(0, 7);
  const row = document.createElement('article');
  row.className = 'audio-row p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-light-surface-container-low';
  row.dataset.title = file.title.toLowerCase();
  row.dataset.date = date;
  const details = document.createElement('div');
  details.className = 'flex flex-col gap-2 min-w-0 flex-1';
  const title = document.createElement('h2');
  title.className = 'font-title text-title-md text-light-on-surface';
  title.textContent = file.title;
  const meta = document.createElement('p');
  meta.className = 'font-body text-body-sm text-light-on-surface-variant';
  meta.textContent = `Uploaded ${new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  }).format(uploadedAt)}`;
  const player = document.createElement('audio');
  player.controls = true;
  player.preload = 'metadata';
  player.src = file.publicUrl;
  player.setAttribute('aria-label', file.title);
  const download = document.createElement('a');
  download.className = 'inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-light-outline-variant text-light-primary font-label text-label-md';
  download.href = file.publicUrl;
  download.download = file.title;
  download.textContent = 'Download';
  details.append(title, meta, player);
  row.append(details, download);
  document.getElementById('audios-list').prepend(row);

  const select = document.getElementById('audio-date-filter');
  if (!Array.from(select.options).some((option) => option.value === date)) {
    const option = document.createElement('option');
    option.value = date;
    option.textContent = new Intl.DateTimeFormat('en-GB', {
      month: 'long',
      year: 'numeric'
    }).format(uploadedAt);
    select.appendChild(option);
  }
}

async function loadUploadedAudios() {
  const assemblyId = new URLSearchParams(window.location.search).get('assembly');
  if (!assemblyId) {
    filterAudios();
    return;
  }
  try {
    const files = await window.lifeWordSupabaseService.listArchiveFiles('audio', assemblyId);
    files.forEach(addAudio);
    filterAudios();
  } catch (error) {
    console.error('Unable to load uploaded audio.', error);
    window.alert('Unable to load uploaded audio. Please refresh to try again.');
  }
}

document.addEventListener('submit', async (event) => {
  if (event.target.dataset.submit !== 'audio-upload') return;

  event.preventDefault();
  const form = event.target;
  const file = form.querySelector('input[type="file"]').files[0];
  if (!file) {
    window.alert('Select an audio file to upload.');
    return;
  }

  const wrap = document.getElementById('upload-progress-wrap');
  const bar = document.getElementById('upload-bar');
  const pct = document.getElementById('upload-percent');
  const title = document.getElementById('new-audio-title').value.trim() || file.name;
  const submitButton = form.querySelector('button[type="submit"]');
  wrap.hidden = false;
  submitButton.disabled = true;
  try {
    const user = await window.lifeWordAuth.requireUser();
    if (!user) return;
    const assemblyId = new URLSearchParams(window.location.search).get('assembly');
    if (!assemblyId) throw new Error('Select an assembly before uploading audio.');
    const uploaded = await window.lifeWordSupabaseService.uploadArchiveFile('audio', file, title, assemblyId);
    if (!uploaded) return;
    addAudio(uploaded);
    bar.style.width = '100%';
    pct.textContent = '100%';
    document.getElementById('upload-modal').close();
    document.getElementById('uploaded-name').textContent = title;
    document.getElementById('upload-confirmation').hidden = false;
  } catch (error) {
    console.error('Unable to upload audio.', error);
    window.alert(error.message || 'Unable to upload audio. Please try again.');
  } finally {
    wrap.hidden = true;
    bar.style.width = '0%';
    pct.textContent = '0%';
    submitButton.disabled = false;
  }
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
      window.alert('This sample recording does not include an audio file.');
      break;
    }
    case 'download-sample':
      window.alert('This sample recording does not include an audio file.');
      break;
  }
});

loadUploadedAudios();
