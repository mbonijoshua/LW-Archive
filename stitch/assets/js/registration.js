document.addEventListener('submit', (event) => {
  if (event.target.dataset.submit !== 'registration') return;

  event.preventDefault();

  const form = event.target;
  const fields = form.querySelectorAll('input, select');
  const assemblyName = fields[0].value.trim();
  const region = fields[1].value.trim();
  const division = fields[2].value.trim();
  const town = fields[3].value.trim();
  const preacher = fields[4].value.trim();
  const contact = fields[5].value.trim();
  const id = `assembly-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const assembly = {
    id,
    name: assemblyName,
    region,
    division,
    town,
    preacher,
    contact
  };

  let assemblies = [];
  try {
    assemblies = JSON.parse(localStorage.getItem('life-word-assemblies') || '[]');
  } catch (error) {
    console.error('Unable to read saved assemblies.', error);
    assemblies = [];
  }
  assemblies.push(assembly);
  localStorage.setItem('life-word-assemblies', JSON.stringify(assemblies));

  const portalLink = document.querySelector('#reg-confirmation a');
  portalLink.href = `assembly.html?assembly=${encodeURIComponent(id)}`;
  document.getElementById('reg-confirmation').hidden = false;
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

document.addEventListener('click', (event) => {
  const control = event.target.closest('[data-action]');
  if (!control) return;

  const dialog = document.getElementById(control.dataset.dialog);

  if (control.dataset.action === 'show-dialog') dialog.showModal();
  if (control.dataset.action === 'close-dialog') dialog.close();
});
