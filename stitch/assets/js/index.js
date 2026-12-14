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

async function loadRegisteredAssemblies() {
  const grid = document.getElementById('assemblies-grid');
  const emptyState = document.getElementById('empty-assemblies');
  let assemblies = [];
  let deletedIds = [];

  try {
    deletedIds = JSON.parse(localStorage.getItem('life-word-deleted-assemblies') || '[]');
  } catch (error) {
    console.error('Unable to read deleted assemblies.', error);
  }

  try {
    const { data, error } = await window.lifeWordSupabase
      .from('assemblies')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    assemblies = data;
  } catch (error) {
    console.error('Unable to load registered assemblies.', error);
    window.alert('Unable to load assemblies from Supabase.');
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

document.addEventListener('click', async (event) => {
  const control = event.target.closest('[data-action]');
  if (!control) return;

  if (control.dataset.action === 'delete-assembly') {
    const assemblyName = control.dataset.assemblyName;
    if (!window.confirm(`Delete ${assemblyName}? This action cannot be undone.`)) return;

    const assemblyId = control.dataset.assemblyId;
    let deletedIds = [];

    try {
      deletedIds = JSON.parse(localStorage.getItem('life-word-deleted-assemblies') || '[]');
    } catch (error) {
      console.error('Unable to read deleted assemblies.', error);
    }

    try {
      const { error } = await window.lifeWordSupabase
        .from('assemblies')
        .delete()
        .eq('id', assemblyId);

      if (error) throw error;

      if (!deletedIds.includes(assemblyId)) deletedIds.push(assemblyId);
      localStorage.setItem('life-word-deleted-assemblies', JSON.stringify(deletedIds));
    } catch (error) {
      console.error('Unable to delete assembly.', error);
      window.alert('Unable to delete this assembly. Please try again.');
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
