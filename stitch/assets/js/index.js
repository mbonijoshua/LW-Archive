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

const assemblyCardTemplate = document.querySelector('#assembly-card-template').content
  .querySelector('.assembly-card-container');

function createAssemblyCard(assembly) {
  const template = assemblyCardTemplate;
  const container = template.cloneNode(true);
  const card = container.querySelector('.assembly-card');
  container.dataset.assemblyId = assembly.id;
  card.dataset.assemblyId = assembly.id;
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
  deleteButton.dataset.ownerId = assembly.created_by || '';
  deleteButton.setAttribute('aria-label', `Delete ${assembly.name}`);
  const currentUser = window.lifeWordAuth
    ? window.lifeWordAuth.getCurrentUser()
    : null;
  deleteButton.hidden = !currentUser;
  return container;
}

async function loadRegisteredAssemblies() {
  const grid = document.getElementById('assemblies-grid');
  const emptyState = document.getElementById('empty-assemblies');
  let assemblies = [];
  let loadedFromSupabase = false;
  try {
    assemblies = await window.lifeWordSupabaseService.listAssemblies();
    loadedFromSupabase = true;
  } catch (error) {
    console.error('Unable to load registered assemblies.', error);
    window.alert('Unable to load assemblies from Supabase.');
  }

  if (loadedFromSupabase) {
    document.querySelectorAll('.assembly-card-container').forEach((container) => {
      container.remove();
    });
  }

  assemblies.forEach((assembly) => {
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
  document.getElementById('empty-assemblies').hidden = count > 0;
}

loadRegisteredAssemblies();

document.addEventListener('click', async (event) => {
  const control = event.target.closest('[data-action]');
  if (!control) return;

  if (control.dataset.action === 'delete-assembly') {
    let user;
    try {
      user = await window.lifeWordAuth.requireUser();
    } catch (error) {
      console.error('Unable to verify contributor access.', error);
      window.alert(error.message || 'Unable to verify your sign-in. Please try again.');
      return;
    }
    if (!user) return;
    const assemblyName = control.dataset.assemblyName;
    if (!window.confirm(`Delete ${assemblyName}? This action cannot be undone.`)) return;

    const assemblyId = control.dataset.assemblyId;

    try {
      await window.lifeWordSupabaseService.deleteAssembly(assemblyId);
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
