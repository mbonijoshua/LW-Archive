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

function addPhoto(file) {
  const uploadedAt = new Date(file.created_at);
  const month = new Intl.DateTimeFormat('en-GB', { month: 'long' }).format(uploadedAt);
  const year = String(uploadedAt.getFullYear());
  const dateKey = uploadedAt.toISOString().slice(0, 10);
  const monthSelect = document.getElementById('photo-month');
  if (!Array.from(monthSelect.options).some((option) => option.value === month)) {
    const option = document.createElement('option');
    option.value = month;
    option.textContent = month;
    monthSelect.appendChild(option);
  }
  const yearSelect = document.getElementById('photo-year');
  if (!Array.from(yearSelect.options).some((option) => option.value === year)) {
    const option = document.createElement('option');
    option.value = year;
    option.textContent = year;
    yearSelect.appendChild(option);
  }
  let group = Array.from(document.querySelectorAll('.photo-group')).find((candidate) => {
    return candidate.dataset.date === dateKey;
  });

  if (!group) {
    group = document.createElement('section');
    group.className = 'photo-group flex flex-col gap-3';
    group.dataset.month = month;
    group.dataset.year = year;
    group.dataset.date = dateKey;
    const heading = document.createElement('h2');
    heading.className = 'font-title text-title-md text-light-on-surface tabular-nums';
    heading.textContent = new Intl.DateTimeFormat('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    }).format(uploadedAt);
    const grid = document.createElement('div');
    grid.className = 'grid grid-cols-4 gap-3';
    group.append(heading, grid);
    document.getElementById('gallery-groups').prepend(group);
  }

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'group relative aspect-square rounded overflow-hidden bg-light-surface-container-low border border-blue-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold';
  button.dataset.action = 'open-photo';
  button.dataset.src = file.publicUrl;
  button.dataset.title = file.title;
  button.dataset.date = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  }).format(uploadedAt);
  const image = document.createElement('img');
  image.src = file.publicUrl;
  image.alt = file.title;
  image.className = 'w-full h-full object-cover';
  button.appendChild(image);
  group.querySelector('div').appendChild(button);
}

async function loadUploadedPhotos() {
  const assemblyId = new URLSearchParams(window.location.search).get('assembly');
  if (!assemblyId) {
    filterPhotos();
    return;
  }
  try {
    const files = await window.lifeWordSupabaseService.listArchiveFiles('photo', assemblyId);
    files.forEach(addPhoto);
    filterPhotos();
  } catch (error) {
    console.error('Unable to load uploaded photos.', error);
    window.alert('Unable to load uploaded photos. Please refresh to try again.');
  }
}

function filterPhotos() {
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
}

function getPhotoDownloadFilename(title) {
  const safeTitle = title
    .normalize('NFKD')
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'photo';
  return /\.[a-z0-9]{2,5}$/i.test(safeTitle) ? safeTitle : `${safeTitle}.jpg`;
}

async function downloadPhoto(url, title) {
  const response = await fetch(url, { mode: 'cors' });
  if (!response.ok) throw new Error('Unable to download this photo.');
  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = getPhotoDownloadFilename(title);
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(objectUrl);
}

document.addEventListener('submit', async (event) => {
  if (event.target.dataset.submit !== 'photo-upload') return;

  event.preventDefault();
  const form = event.target;
  const files = Array.from(form.querySelector('input[type="file"]').files);
  const submitButton = form.querySelector('button[type="submit"]');
  const wrap = document.getElementById('upload-progress-wrap');
  const bar = document.getElementById('upload-bar');
  const pct = document.getElementById('upload-percent');
  if (!files.length) {
    window.alert('Select at least one photo to upload.');
    return;
  }

  wrap.hidden = false;
  submitButton.disabled = true;
  const assemblyId = new URLSearchParams(window.location.search).get('assembly');
  if (!assemblyId) {
    window.alert('Select an assembly before uploading photos.');
    return;
  }

  try {
    const user = await window.lifeWordAuth.requireUser();
    if (!user) return;

    for (let index = 0; index < files.length; index++) {
      const uploaded = await window.lifeWordSupabaseService.uploadArchiveFile(
        'photo',
        files[index],
        files[index].name,
        assemblyId
      );
      if (uploaded) addPhoto(uploaded);
      const progress = Math.round(((index + 1) / files.length) * 100);
      bar.style.width = `${progress}%`;
      pct.textContent = `${progress}%`;
    }

    document.getElementById('upload-modal').close();
    document.getElementById('upload-confirmation').hidden = false;
  } catch (error) {
    console.error('Unable to upload photos.', error);
    window.alert(error.message || 'Unable to upload photos. Please try again.');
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

document.getElementById('photo-download-link').addEventListener('click', async (event) => {
  event.preventDefault();
  const link = event.currentTarget;
  const title = document.getElementById('photo-modal-title').textContent;
  try {
    await downloadPhoto(link.href, title);
  } catch (error) {
    console.error('Unable to download photo.', error);
    window.alert(error.message || 'Unable to download this photo.');
  }
});

loadUploadedPhotos();
