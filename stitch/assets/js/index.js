document.addEventListener('input', (event) => {
  if (event.target.dataset.filter !== 'assemblies') return;

  const query = event.target.value.trim().toLowerCase();
  const cards = document.querySelectorAll('.assembly-card');
  let visible = 0;

  cards.forEach((card) => {
    const match = !query || card.dataset.assembly.includes(query);
    card.hidden = !match;
    if (match) visible++;
  });

  document.getElementById('empty-assemblies').hidden = visible > 0;
  document.getElementById('assembly-count').textContent =
    visible + (visible === 1 ? ' registered assembly' : ' registered assemblies');
});

function createAssemblyCard(assembly) {
  const template = document.querySelector('.assembly-card-container');
  const container = template.cloneNode(true);
  const card = container.querySelector('.assembly-card');
  container.dataset.assemblyId = assembly.id;
  card.href = `stitch/assembly.html?assembly=${encodeURIComponent(assembly.id)}`;
  card.dataset.assembly = [
    assembly.name,
    assembly.town,
    assembly.division,
    assembly.region
  ].join(' ').toLowerCase();
  card.querySelector('h2').textContent = assembly.name;
  card.querySelector('header p span:last-child').textContent =
    `${assembly.town}, ${assembly.region} Region`;
  const deleteButton = container.querySelector('.assembly-card-delete');
  deleteButton.dataset.assemblyId = assembly.id;
  deleteButton.dataset.assemblyName = assembly.name;
  deleteButton.setAttribute('aria-label', `Delete ${assembly.name}`);
  return container;
}

function loadRegisteredAssemblies() {
  const grid = document.getElementById('assemblies-grid');
  const emptyState = document.getElementById('empty-assemblies');
  let assemblies = [];
  let deletedIds = [];

  try {
    assemblies = JSON.parse(localStorage.getItem('life-word-assemblies') || '[]');
  } catch (error) {
    console.error('Unable to read saved assemblies.', error);
    assemblies = [];
  }

  try {
    deletedIds = JSON.parse(localStorage.getItem('life-word-deleted-assemblies') || '[]');
  } catch (error) {
    console.error('Unable to read deleted assemblies.', error);
  }

  document.querySelectorAll('.assembly-card-container').forEach((container) => {
    if (deletedIds.includes(container.dataset.assemblyId)) container.remove();
  });

  assemblies.forEach((assembly) => {
    if (deletedIds.includes(assembly.id)) return;
    grid.insertBefore(createAssemblyCard(assembly), emptyState);
  });

  document.querySelectorAll('.assembly-card').forEach((card) => {
    const assemblyId = card.dataset.assemblyId ||
      card.querySelector('h2').textContent.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    card.href = `stitch/assembly.html?assembly=${encodeURIComponent(assemblyId)}`;
  });

  const count = document.querySelectorAll('.assembly-card').length;
  document.getElementById('assembly-count').textContent =
    count + (count === 1 ? ' registered assembly' : ' registered assemblies');
}

loadRegisteredAssemblies();

document.addEventListener('click', (event) => {
  const control = event.target.closest('[data-action]');
  if (!control) return;

  if (control.dataset.action === 'delete-assembly') {
    const assemblyName = control.dataset.assemblyName;
    if (!window.confirm(`Delete ${assemblyName}? This action cannot be undone.`)) return;

    const assemblyId = control.dataset.assemblyId;
    let assemblies = [];
    let deletedIds = [];

    try {
      assemblies = JSON.parse(localStorage.getItem('life-word-assemblies') || '[]');
      deletedIds = JSON.parse(localStorage.getItem('life-word-deleted-assemblies') || '[]');
    } catch (error) {
      console.error('Unable to read assemblies for deletion.', error);
    }

    assemblies = assemblies.filter((assembly) => assembly.id !== assemblyId);
    if (!deletedIds.includes(assemblyId)) deletedIds.push(assemblyId);

    try {
      localStorage.setItem('life-word-assemblies', JSON.stringify(assemblies));
      localStorage.setItem('life-word-deleted-assemblies', JSON.stringify(deletedIds));
    } catch (error) {
      console.error('Unable to save assembly deletion.', error);
      return;
    }

    control.closest('.assembly-card-container').remove();

    const visibleCards = document.querySelectorAll('.assembly-card:not([hidden])');
    document.getElementById('assembly-count').textContent =
      visibleCards.length +
      (visibleCards.length === 1 ? ' registered assembly' : ' registered assemblies');
    return;
  }

  const dialog = document.getElementById(control.dataset.dialog);

  if (control.dataset.action === 'show-dialog') dialog.showModal();
  if (control.dataset.action === 'close-dialog') dialog.close();
});
