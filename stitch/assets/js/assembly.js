document.addEventListener('click', (event) => {
  const control = event.target.closest('[data-action]');
  if (!control) return;

  const dialog = document.getElementById(control.dataset.dialog);

  if (control.dataset.action === 'show-dialog') dialog.showModal();
  if (control.dataset.action === 'close-dialog') dialog.close();
});

async function getAssembly() {
  const id = new URLSearchParams(window.location.search).get('assembly');
  if (!id) return null;

  const assembly = await window.lifeWordSupabaseService.getAssembly(id);
  if (assembly) return assembly;

  return null;
}

async function updateAssemblyPortal() {
  let assembly;
  try {
    assembly = await getAssembly();
  } catch (error) {
    console.error('Unable to load assembly.', error);
    window.alert('Unable to load this assembly.');
    return;
  }

  if (!assembly) {
    window.alert('The selected assembly could not be found.');
    window.location.assign('../index.html');
    return;
  }

  const locationText = `${assembly.town}, ${assembly.division}, ${assembly.region} Region`;

  document.title = `${assembly.name} — Overview | Life Word Archive`;
  document.querySelector('main h1').textContent = assembly.name;
  document.querySelector('main section p span:last-child').textContent = locationText;
  document.querySelector('body > div > header span:not(.material-symbols-outlined)').textContent =
    assembly.name;

  const sidebarIdentity = document.querySelector('body > div > aside > div:nth-child(2)');
  sidebarIdentity.querySelector('span:first-child').textContent = assembly.name;
  sidebarIdentity.querySelector('span:last-child').textContent = assembly.town;
}

function preservePortalLinks() {
  const id = new URLSearchParams(window.location.search).get('assembly');
  if (!id) return;

  document.querySelectorAll('a[href="assembly.html"], a[href="reports.html"], a[href="photos.html"], a[href="videos.html"], a[href="audios.html"]')
    .forEach((link) => {
      link.href = `${link.getAttribute('href')}?assembly=${encodeURIComponent(id)}`;
    });
}

updateAssemblyPortal();
preservePortalLinks();
