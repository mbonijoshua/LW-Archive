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

function addVideo(file) {
  const uploadedAt = new Date(file.created_at);
  const date = uploadedAt.toISOString().slice(0, 7);
  const displayDate = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  }).format(uploadedAt);
  const card = document.createElement('article');
  card.className = 'video-card h-full bg-light-surface-container-lowest border border-blue-border rounded-md overflow-hidden shadow-sm flex flex-col';
  card.dataset.title = file.title.toLowerCase();
  card.dataset.date = date;
  const video = document.createElement('video');
  video.className = 'w-full aspect-video bg-black';
  video.controls = true;
  video.preload = 'metadata';
  video.src = file.publicUrl;
  video.setAttribute('aria-label', file.title);
  const body = document.createElement('div');
  body.className = 'p-5 flex flex-col gap-1';
  const title = document.createElement('h2');
  title.className = 'font-title text-title-md text-light-on-surface';
  title.textContent = file.title;
  const meta = document.createElement('p');
  meta.className = 'font-body text-body-sm text-light-on-surface-variant tabular-nums';
  meta.textContent = `Uploaded ${displayDate}`;
  const link = document.createElement('a');
  link.className = 'mx-5 mb-5 inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-light-outline-variant text-light-primary font-label text-label-md';
  link.href = file.publicUrl;
  link.download = file.title;
  link.textContent = 'Download';
  body.append(title, meta);
  card.append(video, body, link);
  document.getElementById('videos-grid').prepend(card);

  const select = document.getElementById('video-date-filter');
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

async function loadUploadedVideos() {
  const assemblyId = new URLSearchParams(window.location.search).get('assembly') || 'santa-assembly';
  try {
    const files = await window.lifeWordSupabaseService.listArchiveFiles('video', assemblyId);
    files.forEach(addVideo);
    filterVideos();
  } catch (error) {
    console.error('Unable to load uploaded videos.', error);
    window.alert('Unable to load uploaded videos. Please refresh to try again.');
  }
}

document.addEventListener('submit', async (event) => {
  if (event.target.dataset.submit !== 'video-upload') return;

  event.preventDefault();
  const form = event.target;
  const file = form.querySelector('input[type="file"]').files[0];
  if (!file) {
    window.alert('Select a video to upload.');
    return;
  }

  const wrap = document.getElementById('upload-progress-wrap');
  const bar = document.getElementById('upload-bar');
  const pct = document.getElementById('upload-percent');
  const title = document.getElementById('new-video-title').value.trim() || file.name;
  const submitButton = form.querySelector('button[type="submit"]');
  wrap.hidden = false;
  submitButton.disabled = true;
  try {
    const user = await window.lifeWordAuth.requireUser();
    if (!user) return;
    const assemblyId = new URLSearchParams(window.location.search).get('assembly') || 'santa-assembly';
    const uploaded = await window.lifeWordSupabaseService.uploadArchiveFile('video', file, title, assemblyId);
    if (!uploaded) return;
    addVideo(uploaded);
    bar.style.width = '100%';
    pct.textContent = '100%';
    document.getElementById('upload-modal').close();
    document.getElementById('uploaded-name').textContent = title;
    document.getElementById('upload-confirmation').hidden = false;
  } catch (error) {
    console.error('Unable to upload video.', error);
    window.alert(error.message || 'Unable to upload the video. Please try again.');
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
    case 'open-video':
      document.getElementById('video-modal-title').textContent =
        control.dataset.title;
      document.getElementById('video-modal-date').textContent =
        `${control.dataset.date} — sample poster only; no video file is available.`;
      document.getElementById('video-modal-poster').src = control.dataset.src;
      document.getElementById('video-modal-download').href = control.dataset.src;
      document.getElementById('video-modal-download').download =
        control.dataset.title.replace(/[^a-zA-Z0-9._-]+/g, '-') + '.jpg';
      document.getElementById('video-modal').showModal();
      break;
  }
});

loadUploadedVideos();
